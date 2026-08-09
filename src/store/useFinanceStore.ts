import { useCallback } from 'react';
import { useIntl } from 'react-intl';
import { create } from 'zustand';
import type {
  AiMode,
  ChatMessage,
  LedgerTransaction,
  ShoppingListData,
  TransactionData,
  TransactionType,
  WidgetPayload,
} from '../types';
import { localeForCurrency } from '../lib/currency';

export const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const todayISO = () => new Date().toISOString().split('T')[0];

export type PendingClarification = {
  intent: 'transaction' | 'financial_impact' | 'shopping_list';
  originalPrompt: string;
  isIncome?: boolean;
};

interface FinanceState {
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  currency: string;
  locale: string;
  transactions: LedgerTransaction[];

  messages: ChatMessage[];
  activeWidget: WidgetPayload | null;
  isGenerating: boolean;
  showJsonInspector: boolean;
  aiMode: AiMode;
  pendingClarification: PendingClarification | null;

  pushTransaction: (data: {
    description: string;
    amount: number;
    category: string;
    transactionType: TransactionType;
    date?: string;
  }) => void;

  setCurrency: (currency: string) => void;

  convertListToExpense: (list: ShoppingListData) => void;

  addMessage: (message: Omit<ChatMessage, 'id' | 'time'>) => void;
  clearChat: () => void;

  setActiveWidget: (widget: WidgetPayload | null) => void;
  resetWidget: () => void;

  setShowJsonInspector: (open: boolean) => void;
  setIsGenerating: (generating: boolean) => void;
  setAiMode: (mode: AiMode) => void;

  setPendingClarification: (pending: PendingClarification) => void;
  clearPendingClarification: () => void;
}

let messageSeq = 0;

export const useFinanceStore = create<FinanceState>((set) => ({
  currentBalance: 3450000.0,
  monthlyIncome: 4200000.0,
  monthlyExpenses: 1850000.0,
  currency: 'COP',
  locale: 'es-CO',
  transactions: [
    { id: 1, date: '2026-08-01', category: 'Ingreso', description: 'Pago Nomina Empresa', amount: 4200000.0, type: 'income' },
    { id: 2, date: '2026-08-02', category: 'Vivienda', description: 'Arriendo & Servicios', amount: 1200000.0, type: 'expense' },
    { id: 3, date: '2026-08-04', category: 'Alimentos', description: 'Supermercado Mensual', amount: 450000.0, type: 'expense' },
    { id: 4, date: '2026-08-06', category: 'Servicios', description: 'Suscripciones Cloud', amount: 200000.0, type: 'expense' },
  ],

  messages: [
    {
      id: ++messageSeq,
      role: 'assistant',
      text: '¡Hola! Soy tu Copiloto Financiero GenUI. Escribe cualquier gasto, consulta de compra o solicitud de reporte para generar una interfaz interactiva.',
      time: 'Ahora',
    },
  ],
  activeWidget: null,
  isGenerating: false,
  showJsonInspector: false,
  aiMode: 'local',
  pendingClarification: null,

  pushTransaction: (data) =>
    set((state) => {
      const tx: LedgerTransaction = {
        id: Date.now(),
        date: data.date ?? todayISO(),
        category: data.category,
        description: data.description,
        amount: data.amount,
        type: data.transactionType,
      };
      const delta = data.transactionType === 'expense' ? -data.amount : data.amount;
      return {
        transactions: [...state.transactions, tx],
        currentBalance: state.currentBalance + delta,
        monthlyExpenses:
          data.transactionType === 'expense'
            ? state.monthlyExpenses + data.amount
            : state.monthlyExpenses,
        monthlyIncome:
          data.transactionType === 'income'
            ? state.monthlyIncome + data.amount
            : state.monthlyIncome,
      };
    }),

  setCurrency: (currency) => set({ currency, locale: localeForCurrency(currency) }),

  convertListToExpense: (list) => {
    const total = (list.items ?? []).reduce(
      (acc, item) => acc + (item.checked ? item.estimatedPrice : 0),
      0
    );
    if (total <= 0) return;
    useFinanceStore
      .getState()
      .pushTransaction({
        description: list.title ?? 'Lista de Compras',
        amount: total,
        category: 'Alimentos',
        transactionType: 'expense',
      });
    useFinanceStore.getState().addMessage({
      role: 'assistant',
      text: `✅ Lista "${list.title ?? 'Lista de Compras'}" registrada como egreso por ${formatCurrency(total)} en Alimentos.`,
    });
    useFinanceStore.getState().resetWidget();
  },

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { ...message, id: ++messageSeq, time: nowTime() },
      ],
    })),

  clearChat: () =>
    set({
      messages: [
        {
          id: ++messageSeq,
          role: 'assistant',
          text: 'Chat reiniciado. ¿En qué te puedo ayudar?',
          time: 'Ahora',
        },
      ],
      activeWidget: null,
      pendingClarification: null,
    }),

  setActiveWidget: (widget) => set({ activeWidget: widget }),
  resetWidget: () => set({ activeWidget: null }),

  setShowJsonInspector: (open) => set({ showJsonInspector: open }),
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  setAiMode: (mode) => set({ aiMode: mode }),

  setPendingClarification: (pending) => set({ pendingClarification: pending }),
  clearPendingClarification: () => set({ pendingClarification: null }),
}));

export function confirmTransaction(data: TransactionData) {
  const store = useFinanceStore.getState();
  store.pushTransaction(data);
  store.addMessage({
    role: 'assistant',
    text: `✅ Transacción "${data.description}" por ${formatCurrency(data.amount)} registrada exitosamente en el Libro Mayor.`,
  });
  store.resetWidget();
}

const formatterCache = new Map<string, Intl.NumberFormat>();

export const formatCurrency = (value: number) => {
  const { locale, currency } = useFinanceStore.getState();
  const key = `${locale}:${currency}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatterCache.set(key, formatter);
  }
  return formatter.format(value || 0);
};

export function useCurrencyFormatter() {
  const intl = useIntl();
  const currency = useFinanceStore((s) => s.currency);
  return useCallback(
    (value: number) => intl.formatNumber(value || 0, { style: 'currency', currency }),
    [intl, currency]
  );
}
