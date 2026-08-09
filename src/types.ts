export type TransactionType = 'expense' | 'income';

export type RiskLevel = 'safe' | 'moderate' | 'high';

export interface TransactionData {
  transactionType: TransactionType;
  description: string;
  amount: number;
  category: string;
  date?: string;
}

export interface FinancialImpactData {
  itemName: string;
  price: number;
  riskLevel: RiskLevel;
  aiRecommendation: string;
}

export interface ShoppingItem {
  name: string;
  estimatedPrice: number;
  checked?: boolean;
}

export interface ShoppingListData {
  title?: string;
  maxBudget: number;
  items: ShoppingItem[];
}

export interface ReportCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface FinancialReportData {
  periodTitle: string;
  totalExpenses: number;
  netSavings: number;
  dailyAverage: number;
  categories: ReportCategory[];
  insights: string[];
}

export type WidgetType = 'transaction' | 'financial_impact' | 'shopping_list' | 'financial_report';

export type WidgetPayload =
  | { type: 'transaction'; title: string; data: TransactionData }
  | { type: 'financial_impact'; title: string; data: FinancialImpactData }
  | { type: 'shopping_list'; title: string; data: ShoppingListData }
  | { type: 'financial_report'; title: string; data: FinancialReportData };

export const WIDGET_TYPES: WidgetType[] = [
  'transaction',
  'financial_impact',
  'shopping_list',
  'financial_report',
];

export type AiMode = 'chrome' | 'local';

export interface LedgerTransaction {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
  type: TransactionType;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  widget?: WidgetPayload;
}
