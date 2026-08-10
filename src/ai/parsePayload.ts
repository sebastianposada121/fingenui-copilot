import type { RiskLevel, WidgetPayload } from '../types';
import { CATEGORIES, CATEGORY_COLORS, RISK_LEVELS, type FinancialContext } from './contract';
import { detectCategory } from './intent';
import { todayISO } from '../store/useFinanceStore';

export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('No se encontró un objeto JSON válido en la respuesta del motor.');
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

export function parseWidgetPayload(raw: unknown): WidgetPayload | null {
  try {
    if (typeof raw !== 'object' || raw === null) return null;
    const obj = raw as Record<string, unknown>;
    const type = obj.type;
    if (typeof type !== 'string' || !['transaction', 'financial_impact', 'shopping_list', 'financial_report'].includes(type)) {
      return null;
    }
    if (typeof obj.data !== 'object' || obj.data === null) return null;
    return obj as unknown as WidgetPayload;
  } catch {
    return null;
  }
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  if (typeof value === 'string') {
    const cleaned = value.trim().replace(/\s+|[$€£]/g, '');
    const normalized = /^\d+,\d{1,2}$/.test(cleaned) ? cleaned.replace(',', '.') : cleaned.replace(/,/g, '');
    const n = parseFloat(normalized);
    if (!Number.isNaN(n)) return n;
  }
  return null;
}

const isString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

const isoDate = (v: unknown): string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : todayISO();

function normalizeCategory(category: unknown, description: string): string {
  if (isString(category) && CATEGORIES.includes(category as (typeof CATEGORIES)[number])) return category;
  return detectCategory(description);
}

function defaultRecommendation(risk: RiskLevel, price: number, ctx: FinancialContext): string {
  if (risk === 'high') {
    return `⚠️ ALTO RIESGO: La compra (${price.toFixed(2)}) excede tu balance disponible actual. Evita financiar esta compra sin un colchón de emergencia.`;
  }
  if (risk === 'moderate') {
    return `Precaución: Esta compra absorbe más del 25% de tu liquidez disponible (${ctx.currentBalance.toFixed(2)}). Considera posponerla o fraccionarla en pagos.`;
  }
  return 'La compra es viable. Mantienes un colchón financiero sólido y tu liquidez no se compromete.';
}

type RawData = Record<string, unknown>;

function normalizeTransaction(raw: RawData): WidgetPayload | null {
  const data = raw.data as RawData;
  const amount = toNumber(data.amount);
  if (amount === null) return null;
  return {
    type: 'transaction',
    title: isString(raw.title) ? (raw.title as string) : 'Confirmación de Transacción',
    data: {
      transactionType: data.transactionType === 'income' ? 'income' : 'expense',
      description: isString(data.description) ? (data.description as string) : 'Transacción registrada',
      amount,
      category: normalizeCategory(data.category, isString(data.description) ? (data.description as string) : ''),
      date: isoDate(data.date),
    },
  };
}

function normalizeImpact(raw: RawData, ctx: FinancialContext): WidgetPayload | null {
  const data = raw.data as RawData;
  const price = toNumber(data.price);
  if (price === null) return null;

  let risk: RiskLevel = data.riskLevel as RiskLevel;
  if (!RISK_LEVELS.includes(risk)) {
    risk = price > ctx.currentBalance ? 'high' : price > ctx.currentBalance * 0.25 ? 'moderate' : 'safe';
  }

  return {
    type: 'financial_impact',
    title: isString(raw.title) ? (raw.title as string) : 'Simulador de Impacto de Compra',
    data: {
      itemName: isString(data.itemName) ? (data.itemName as string) : 'Artículo Solicitado',
      price,
      riskLevel: risk,
      aiRecommendation: isString(data.aiRecommendation)
        ? (data.aiRecommendation as string)
        : defaultRecommendation(risk, price, ctx),
    },
  };
}

function normalizeShoppingList(raw: RawData): WidgetPayload {
  const data = raw.data as RawData;
  const maxBudget = toNumber(data.maxBudget) ?? 30000;
  const rawItems = Array.isArray(data.items) ? (data.items as RawData[]) : [];
  const items = rawItems.map((item, index) => ({
    name: isString(item.name) ? (item.name as string) : `Ítem ${index + 1}`,
    estimatedPrice: toNumber(item.estimatedPrice) ?? 0,
    checked: typeof item.checked === 'boolean' ? item.checked : false,
  }));

  return {
    type: 'shopping_list',
    title: isString(raw.title) ? (raw.title as string) : 'Lista de Compras Presupuestada',
    data: {
      title: isString(data.title) ? (data.title as string) : 'Lista de Compras',
      maxBudget,
      items,
    },
  };
}

function normalizeFinancialReport(raw: RawData): WidgetPayload {
  const data = raw.data as RawData;
  const rawCats = Array.isArray(data.categories) ? (data.categories as RawData[]) : [];
  const categories = rawCats.map((cat, index) => ({
    name: isString(cat.name) ? (cat.name as string) : `Categoría ${index + 1}`,
    amount: toNumber(cat.amount) ?? 0,
    percentage: toNumber(cat.percentage) ?? 0,
    color: isString(cat.color) ? (cat.color as string) : CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));
  const insights = Array.isArray(data.insights)
    ? (data.insights as unknown[]).filter(isString)
    : [];

  return {
    type: 'financial_report',
    title: isString(raw.title) ? (raw.title as string) : 'Reporte Financiero Consolidado',
    data: {
      periodTitle: isString(data.periodTitle) ? (data.periodTitle as string) : 'Resumen Mensual',
      totalExpenses: toNumber(data.totalExpenses) ?? 0,
      netSavings: toNumber(data.netSavings) ?? 0,
      dailyAverage: toNumber(data.dailyAverage) ?? 0,
      categories,
      insights,
    },
  };
}

export function normalizePayload(payload: WidgetPayload | null, context: FinancialContext): WidgetPayload | null {
  if (!payload) return null;
  const raw = payload as unknown as RawData;
  try {
    switch (payload.type) {
      case 'transaction':
        return normalizeTransaction(raw);
      case 'financial_impact':
        return normalizeImpact(raw, context);
      case 'shopping_list':
        return normalizeShoppingList(raw);
      case 'financial_report':
        return normalizeFinancialReport(raw);
      default:
        return null;
    }
  } catch {
    return null;
  }
}
