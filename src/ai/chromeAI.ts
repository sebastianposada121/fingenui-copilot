import type { WidgetPayload } from '../types';
import { buildSystemPrompt, type FinancialContext } from './contract';
import { extractJson, normalizePayload, parseWidgetPayload } from './parsePayload';

declare global {
  interface Window {
    ai?: {
      languageModel?: ChromeAIFactory;
      assistant?: ChromeAIFactory;
    };
  }
}

interface AILanguageSession {
  prompt: (input: string) => Promise<string>;
  destroy?: () => void;
}

interface ChromeAIFactory {
  create?: (options?: Record<string, unknown>) => Promise<AILanguageSession>;
  createSession?: (options?: Record<string, unknown>) => Promise<AILanguageSession>;
  available?: () => Promise<'available' | 'unavailable' | 'downloading'> | 'available' | 'unavailable' | 'downloading';
  canCreateSession?: () => Promise<boolean> | boolean;
}

let cachedSession: AILanguageSession | null = null;

function getFactory(): ChromeAIFactory | null {
  const ai = window.ai;
  const factory = ai?.languageModel ?? ai?.assistant;
  return factory ?? null;
}

export function isChromeAIAvailable(): boolean {
  return getFactory() !== null;
}

export async function canUseChromeAI(): Promise<boolean> {
  const factory = getFactory();
  if (!factory) return false;

  if (typeof factory.canCreateSession === 'function') {
    try {
      if ((await factory.canCreateSession()) === false) return false;
    } catch {
      /* continuar con otros chequeos */
    }
  }

  if (typeof factory.available === 'function') {
    try {
      const status = await factory.available();
      if (status === 'unavailable') return false;
      return true;
    } catch {
      /* continuar */
    }
  }

  return true;
}

async function getSession(): Promise<AILanguageSession | null> {
  if (cachedSession) return cachedSession;

  const factory = getFactory();
  if (!factory) return null;

  const create = factory.create ?? factory.createSession;
  if (typeof create !== 'function') return null;

  try {
    cachedSession = await create.call(factory, {
      systemPrompt: buildSystemPrompt(),
      temperature: 0,
      topK: 1,
    });
    return cachedSession;
  } catch (err) {
    console.warn('[ChromeAI] No se pudo crear la sesión:', err);
    cachedSession = null;
    return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label}: timeout`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function buildQuery(prompt: string, context: FinancialContext): string {
  return `CONTEXTO FINANCIERO ACTUAL DEL USUARIO (últimas transacciones):
${JSON.stringify({
  currentBalance: context.currentBalance,
  monthlyIncome: context.monthlyIncome,
  monthlyExpenses: context.monthlyExpenses,
  recentTransactions: context.transactions.slice(-4),
})}

Consulta del usuario: "${prompt}"

Responde ÚNICAMENTE con el objeto JSON que mapee a un widget GenUI, sin texto adicional.`;
}

export async function generateWithChromeAI(prompt: string, context: FinancialContext): Promise<WidgetPayload | null> {
  if (!(await canUseChromeAI())) return null;

  const session = await getSession();
  if (!session) return null;

  try {
    const raw = await withTimeout(session.prompt(buildQuery(prompt, context)), 15000, '[ChromeAI]');
    const parsed = extractJson(raw);
    const widget = parseWidgetPayload(parsed);
    return normalizePayload(widget, context);
  } catch (err) {
    console.error('[ChromeAI] Falló la generación:', err);
    return null;
  }
}
