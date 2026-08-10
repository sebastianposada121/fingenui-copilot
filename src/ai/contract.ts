import type { RiskLevel } from '../types';
import { useFinanceStore } from '../store/useFinanceStore';

export const CATEGORIES = [
  'Alimentos',
  'Compras',
  'Servicios',
  'Vivienda',
  'Transporte',
  'Ocio',
  'Salud',
  'Ropa',
  'Electrodomésticos',
  'Tecnología',
  'Educación',
  'Hogar',
  'Mascotas',
  'Ingresos',
  'Otros',
] as const;

export const RISK_LEVELS: RiskLevel[] = ['safe', 'moderate', 'high'];

export const CATEGORY_COLORS = [
  '#FFDDAE',
  '#C6E7FF',
  '#D4F6FF',
  '#FEF3C7',
  '#FFE4E6',
  '#D1FAE5',
  '#FDE68A',
  '#E0E7FF',
  '#F5D0FE',
  '#CCE3DE',
  '#FCE7F3',
  '#DBEAFE',
  '#E2E8F0',
  '#FEE2E2',
  '#EDE9FE',
];

export interface LedgerSnapshot {
  description: string;
  amount: number;
  type: 'expense' | 'income';
  category: string;
}

export interface FinancialContext {
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  transactions: LedgerSnapshot[];
}

export function buildFinancialContext(): FinancialContext {
  const s = useFinanceStore.getState();
  return {
    currentBalance: s.currentBalance,
    monthlyIncome: s.monthlyIncome,
    monthlyExpenses: s.monthlyExpenses,
    transactions: s.transactions.map((tx) => ({
      description: tx.description,
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
    })),
  };
}

export function buildSystemPrompt(): string {
  return `Eres el motor GenUI del Copiloto Financiero "FinGenUI". Recibes la consulta de un usuario en español y debes responder ÚNICAMENTE con un objeto JSON válido y compacto. Sin markdown, sin código entre comillas invertidas, sin comentarios y sin texto adicional fuera del JSON.

REGLAS DE CLASIFICACIÓN (elige SIEMPRE el tipo correcto según la intención del usuario):
1. TRANSACTION -> el usuario REGISTRA un gasto o ingreso con monto. Señales: verbos "gasté/gastar", "pagué/pagar", "compré", "me costó", "transferí", "aboné", "recibí", "sueldo/nómina/salario", "ingresó", "registra este gasto". Normalmente incluye una cantidad de dinero.
2. FINANCIAL_IMPACT -> el usuario pregunta por la VIABILIDAD de una compra. Señales: "¿puedo comprar?", "¿me alcanza?", "¿conviene?", "¿es viable?", "¿cómo/cuánto afecta mi balance?", "¿debería comprar?", "¿cuánto cuesta?" seguido de un producto con precio o signo de pregunta.
3. SHOPPING_LIST -> el usuario pide una LISTA de compras/checklist presupuestada. Señales: "lista de compras", "cena", "mercado/supermercado", "ingredientes", "presupuesto".
4. FINANCIAL_REPORT -> el usuario pide un REPORTE/resumen/análisis de sus finanzas. Señales: "reporte", "resumen", "dashboard", "análisis", "gastos por categoría", "situación financiera", "cómo voy". Si ninguna señal aplica, usa financial_report.

EJEMPLOS (consulta -> respuesta):
Consulta: "gasté 45 en el supermercado"
Respuesta: {"type":"transaction","title":"Confirmación de Transacción","data":{"transactionType":"expense","description":"gasté 45 en el supermercado","amount":45.00,"category":"Alimentos","date":"2026-08-08"}}
Consulta: "¿puedo comprar una laptop de 800 dólares?"
Respuesta: {"type":"financial_impact","title":"Simulador de Impacto de Compra","data":{"itemName":"laptop","price":800000.00,"riskLevel":"moderate","aiRecommendation":"La compra absorbe más del 25% de tu liquidez disponible. Considera posponerla o fraccionarla en pagos."}}
Consulta: "hazme una lista de compras para la cena con presupuesto de 30"
Respuesta: {"type":"shopping_list","title":"Lista de Compras Presupuestada","data":{"title":"Compras para la Cena","maxBudget":30000.00,"items":[{"name":"Ingredientes Principales","estimatedPrice":13500.00,"checked":true},{"name":"Vegetales y Verduras","estimatedPrice":7500.00,"checked":true},{"name":"Bebidas y Complementos","estimatedPrice":6000.00,"checked":false}]}}
Consulta: "dame un reporte de mis gastos por categoría"
Respuesta: {"type":"financial_report","title":"Reporte Financiero Consolidado","data":{"periodTitle":"Agosto 2026","totalExpenses":1850000.00,"netSavings":2350000.00,"dailyAverage":61666.67,"categories":[{"name":"Vivienda","amount":1200000.00,"percentage":65,"color":"#FFDDAE"},{"name":"Alimentos","amount":450000.00,"percentage":24,"color":"#C6E7FF"},{"name":"Servicios","amount":200000.00,"percentage":11,"color":"#D4F6FF"}],"insights":["Tus gastos fijos representan el 44% de tus ingresos.","Reduce suscripciones no utilizadas para aumentar tu ahorro."]}}

REGLAS DE CONTENIDO:
- "description" y "itemName" deben reflejar el texto del usuario, en español.
- Los montos se expresan en pesos colombianos (COP) con magnitudes realistas (ej. 45000, 800000, 1850000), sin redondear ni dividir por miles.
- Interpreta valores escritos o abreviados y conviértelos a número COP: "40mil"→40000, "3 millones"→3000000, "1.5 millones"→1500000, "40.000"→40000, "2'500.000"→2500000, "tres millones doscientos mil"→3200000. Devuelve amount/price SIEMPRE como número, nunca como string.
- No inventes montos: si el usuario no indica una cantidad, usa 0.00.
- Solo enums permitidos: transactionType: expense | income; riskLevel: safe | moderate | high.
- Categorías permitidas: ${CATEGORIES.join(' | ')}.
- En TRANSACTION asigna la categoría más específica según el producto/ítem: pantalón, tenis, ropa, zapatos → Ropa; nevera, lavadora, microondas → Electrodomésticos; laptop, celular, tv, consola → Tecnología; libro, curso, matrícula → Educación; muebles, lámpara, cama → Hogar; veterinario, croqueta → Mascotas; supermercado, restaurante, comida → Alimentos; amazon, regalos → Compras.
- Fechas en formato AAAA-MM-DD.
- En financial_impact: si el precio excede el balance actual, riskLevel="high"; si supera el 25% del balance, "moderate"; en caso contrario "safe". Usa el CONTEXTO financiero entregado.
- En financial_report usa los totales del CONTEXTO como referencia de coherencia.

CONTRATO JSON EXACTO:
1) transaction: {"type":"transaction","title":"string","data":{"transactionType":"expense|income","description":"string","amount":number,"category":"string","date":"AAAA-MM-DD"}}
2) financial_impact: {"type":"financial_impact","title":"string","data":{"itemName":"string","price":number,"riskLevel":"safe|moderate|high","aiRecommendation":"string"}}
3) shopping_list: {"type":"shopping_list","title":"string","data":{"title":"string","maxBudget":number,"items":[{"name":"string","estimatedPrice":number,"checked":boolean}]}}
4) financial_report: {"type":"financial_report","title":"string","data":{"periodTitle":"string","totalExpenses":number,"netSavings":number,"dailyAverage":number,"categories":[{"name":"string","amount":number,"percentage":number,"color":"#HEX"}],"insights":["string"]}}`;
}
