import type { RiskLevel, WidgetPayload } from '../types';
import { CATEGORY_COLORS, type FinancialContext } from './contract';
import { classifyIntent, detectCategory, extractAmount, isIncomeIntent } from './intent';
import { formatCurrency, todayISO } from '../store/useFinanceStore';

const round2 = (value: number) => Math.round(value * 100) / 100;

function buildReport(context: FinancialContext): WidgetPayload {
  const expenses = context.transactions.filter((tx) => tx.type === 'expense');
  const incomes = context.transactions.filter((tx) => tx.type === 'income');

  const totalExpenses =
    expenses.length > 0
      ? round2(expenses.reduce((acc, tx) => acc + tx.amount, 0))
      : round2(context.monthlyExpenses);

  const totalIncome =
    incomes.length > 0
      ? round2(incomes.reduce((acc, tx) => acc + tx.amount, 0))
      : context.monthlyIncome;

  const netSavings = Math.max(0, round2(totalIncome - totalExpenses));
  const dailyAverage = round2(totalExpenses / 30);

  const byCategory = new Map<string, number>();
  for (const tx of expenses) {
    byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + tx.amount);
  }
  const categories = Array.from(byCategory.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount], index) => ({
      name,
      amount: round2(amount),
      percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }));

  const insights: string[] = [];
  const savingsRate = totalIncome > 0 ? netSavings / totalIncome : 0;
  insights.push(
    savingsRate >= 0.2
      ? `Estás ahorrando el ${Math.round(savingsRate * 100)}% de tus ingresos. Mantén el ritmo o fija una meta del 30%.`
      : `Tu tasa de ahorro es del ${Math.round(savingsRate * 100)}%. Intenta recortar un 5% de gastos variables para reforzar tu fondo de emergencia.`
  );
  const top = categories[0];
  if (top) {
    insights.push(`El mayor gasto del mes fue ${top.name} (${top.percentage}%). Revisa si puedes negociar o reducir ese rubro.`);
  }
  insights.push('Revisa tus suscripciones activas: eliminar las que no usas incrementa tu ahorro directo.');

  const periodTitle =
    new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(new Date()).replace(/^\w/, (c) => c.toUpperCase());

  return {
    type: 'financial_report',
    title: 'Reporte Financiero Consolidado',
    data: {
      periodTitle,
      totalExpenses,
      netSavings,
      dailyAverage,
      categories,
      insights,
    },
  };
}

export function generateLocalWidget(prompt: string, context: FinancialContext): WidgetPayload {
  const intent = classifyIntent(prompt);

  switch (intent) {
    case 'transaction': {
      const isIncome = isIncomeIntent(prompt);
      const amount = extractAmount(prompt) ?? 45000.0;
      return {
        type: 'transaction',
        title: 'Confirmación de Transacción',
        data: {
          transactionType: isIncome ? 'income' : 'expense',
          description: prompt,
          amount,
          category: isIncome ? 'Ingresos' : detectCategory(prompt),
          date: todayISO(),
        },
      };
    }

    case 'financial_impact': {
      const price = extractAmount(prompt) ?? 800000.0;
      const itemName =
        prompt
          .replace(/¿|\?|quiero comprar|puedo comprar|cuanto afecta|como afecta|cuanto cuesta|me alcanza|es viable|me conviene|afecta|comprar/gi, '')
          .replace(/\s*(?:de|por|con)\s*\$?\s*[\d.,]+\s*$/, '')
          .replace(/\s*\$?\s*[\d.,]+\s*$/, '')
          .replace(/^\s*(una|un|el|la|mi|esa|ese)\s+/, '')
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/^./, (c) => c.toUpperCase()) || 'Artículo Solicitado';

      let riskLevel: RiskLevel = 'safe';
      let aiRecommendation =
        'La compra es viable. Mantienes un colchón financiero sólido y tu liquidez no se compromete.';

      if (price > context.currentBalance) {
        riskLevel = 'high';
        aiRecommendation = `⚠️ ALTO RIESGO: La compra de ${formatCurrency(price)} excede tu balance disponible actual (${formatCurrency(context.currentBalance)}). Evita financiarla sin un colchón de emergencia.`;
      } else if (price > context.currentBalance * 0.25) {
        riskLevel = 'moderate';
        aiRecommendation = `Precaución: Esta compra absorbe más del 25% de tu liquidez disponible. Considera posponerla o fraccionarla en pagos.`;
      }

      return {
        type: 'financial_impact',
        title: 'Simulador de Impacto de Compra',
        data: { itemName, price, riskLevel, aiRecommendation },
      };
    }

    case 'shopping_list': {
      const maxBudget = extractAmount(prompt) ?? 30000.0;
      return {
        type: 'shopping_list',
        title: 'Lista de Compras Presupuestada',
        data: {
          title: 'Compras para la Cena / Evento',
          maxBudget,
          items: [
            { name: 'Ingredientes Principales (Proteína)', estimatedPrice: round2(maxBudget * 0.45), checked: true },
            { name: 'Vegetales y Verduras Frescas', estimatedPrice: round2(maxBudget * 0.25), checked: true },
            { name: 'Bebidas & Complementos', estimatedPrice: round2(maxBudget * 0.2), checked: false },
            { name: 'Postre o Snack', estimatedPrice: round2(maxBudget * 0.1), checked: false },
          ],
        },
      };
    }

    case 'financial_report':
    default:
      return buildReport(context);
  }
}
