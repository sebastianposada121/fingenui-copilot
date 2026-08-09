import { useCallback } from 'react';
import type { WidgetPayload } from '../types';
import { formatCurrency, useFinanceStore, type PendingClarification } from '../store/useFinanceStore';
import { extractAmount, isIncomeIntent } from '../ai/intent';
import { generateWidget, type GenerateResult } from '../ai/useGenAI';

function assistantMessage(widget: WidgetPayload): string {
  switch (widget.type) {
    case 'transaction': {
      const label = widget.data.transactionType === 'expense' ? 'gasto' : 'ingreso';
      return `He sintetizado la tarjeta de registro: ${label} de ${formatCurrency(widget.data.amount)} en "${widget.data.category}". Revisa el monto y confirma para impactar tu balance.`;
    }
    case 'financial_impact':
      return `He generado el simulador de impacto para "${widget.data.itemName}" (${formatCurrency(widget.data.price)}) con semáforo de riesgo y proyección de liquidez.`;
    case 'shopping_list':
      return `Aquí tienes la lista "${widget.data.title}" con presupuesto de ${formatCurrency(widget.data.maxBudget)} y ${widget.data.items.length} ítems. Marca los que compres y controla el presupuesto en tiempo real.`;
    case 'financial_report':
      return `He desplegado el dashboard analítico del período ${widget.data.periodTitle} con KPIs, desglose por categorías y recomendaciones estratégicas.`;
  }
}

function clarificationQuestion(pending: PendingClarification): string {
  switch (pending.intent) {
    case 'transaction':
      return pending.isIncome
        ? 'No encuentro el monto del ingreso. ¿De cuánto fue?'
        : 'No encuentro el monto del gasto. ¿De cuánto fue?';
    case 'financial_impact':
      return 'No veo el precio del artículo. ¿Cuánto cuesta?';
    case 'shopping_list':
      return 'No veo el presupuesto. ¿Con cuánto cuentas para la lista?';
  }
}

function clarificationExample(pending: PendingClarification): string {
  switch (pending.intent) {
    case 'transaction':
      return pending.isIncome ? 'Por ejemplo: "ingresé 500"' : 'Por ejemplo: "fue de 45"';
    case 'financial_impact':
      return 'Por ejemplo: "cuesta 800"';
    case 'shopping_list':
      return 'Por ejemplo: "con un presupuesto de 100"';
  }
}

function applyResult(result: GenerateResult, originalPrompt: string): void {
  const store = useFinanceStore.getState();
  if (result.kind === 'need_value') {
    const pending: PendingClarification = {
      intent: result.intent,
      originalPrompt,
      isIncome: result.intent === 'transaction' ? isIncomeIntent(originalPrompt) : undefined,
    };
    store.setPendingClarification(pending);
    store.addMessage({ role: 'assistant', text: clarificationQuestion(pending) });
    return;
  }

  store.setActiveWidget(result.widget);
  store.addMessage({ role: 'assistant', text: assistantMessage(result.widget), widget: result.widget });
}

export function useCopilot() {
  const sendPrompt = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || useFinanceStore.getState().isGenerating) return;

    const store = useFinanceStore.getState();
    store.addMessage({ role: 'user', text: trimmed });
    store.setIsGenerating(true);

    try {
      const pending = useFinanceStore.getState().pendingClarification;
      if (pending) {
        if (extractAmount(trimmed) === null) {
          useFinanceStore.getState().addMessage({
            role: 'assistant',
            text: `Aún no veo el monto. ${clarificationExample(pending)}`,
          });
          return;
        }
        useFinanceStore.getState().clearPendingClarification();
        const result = await generateWidget(`${pending.originalPrompt} ${trimmed}`);
        applyResult(result, pending.originalPrompt);
        return;
      }

      const result = await generateWidget(trimmed);
      applyResult(result, trimmed);
    } catch (err) {
      console.error('[GenUI] Error generando widget:', err);
      useFinanceStore.getState().addMessage({
        role: 'assistant',
        text: 'Ocurrió un inconveniente al generar la interfaz. Inténtalo de nuevo.',
      });
    } finally {
      useFinanceStore.getState().setIsGenerating(false);
    }
  }, []);

  return { sendPrompt };
}
