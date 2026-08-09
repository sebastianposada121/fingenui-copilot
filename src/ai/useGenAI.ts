import type { AiMode, WidgetPayload } from '../types';
import { useFinanceStore } from '../store/useFinanceStore';
import { buildFinancialContext } from './contract';
import { classifyIntent, extractAmount } from './intent';
import { generateLocalWidget } from './localEngine';
import { canUseChromeAI, generateWithChromeAI, isChromeAIAvailable } from './chromeAI';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function detectEngineMode(): AiMode {
  return isChromeAIAvailable() ? 'chrome' : 'local';
}

export type MissingValueIntent = 'transaction' | 'financial_impact' | 'shopping_list';

export type GenerateResult =
  | { kind: 'widget'; widget: WidgetPayload; mode: AiMode }
  | { kind: 'need_value'; intent: MissingValueIntent };

export async function generateWidget(prompt: string): Promise<GenerateResult> {
  const { setAiMode } = useFinanceStore.getState();
  const context = buildFinancialContext();

  const intent = classifyIntent(prompt);
  if (
    (intent === 'transaction' || intent === 'financial_impact' || intent === 'shopping_list') &&
    extractAmount(prompt) === null
  ) {
    return { kind: 'need_value', intent };
  }

  await sleep(450);

  if (await canUseChromeAI()) {
    const widget = await generateWithChromeAI(prompt, context);
    if (widget) {
      setAiMode('chrome');
      return { kind: 'widget', widget, mode: 'chrome' };
    }
    console.warn('[GenUI] Chrome AI no produjo un payload válido; conmutando al motor local.');
  }

  await sleep(300);

  const widget = generateLocalWidget(prompt, context);
  setAiMode('local');
  return { kind: 'widget', widget, mode: 'local' };
}
