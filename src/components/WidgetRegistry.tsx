import type { ComponentType } from 'react';
import type { WidgetPayload } from '../types';
import { TransactionWidget } from '../widgets/TransactionWidget';
import { FinancialImpactWidget } from '../widgets/FinancialImpactWidget';
import { ShoppingListWidget } from '../widgets/ShoppingListWidget';
import { FinancialReportWidget } from '../widgets/FinancialReportWidget';

interface WidgetProps {
  data: never;
  title?: string;
  onAction?: (action: string, payload?: unknown) => void;
}

type WidgetComponent = ComponentType<WidgetProps>;

export const WIDGET_REGISTRY: Record<string, WidgetComponent> = {
  transaction: TransactionWidget as WidgetComponent,
  financial_impact: FinancialImpactWidget as WidgetComponent,
  shopping_list: ShoppingListWidget as WidgetComponent,
  financial_report: FinancialReportWidget as WidgetComponent,
};

interface HostProps {
  widgetData: WidgetPayload | null;
  onAction?: (action: string, payload?: unknown) => void;
}

export function DynamicWidgetHost({ widgetData, onAction }: HostProps) {
  if (!widgetData) return null;

  const Component = WIDGET_REGISTRY[widgetData.type];

  if (!Component) {
    return (
      <div className="p-4 text-xs font-mono text-shrink bg-shrink-bg border border-rose-200 rounded-xl">
        Widget no registrado: {widgetData.type}
      </div>
    );
  }

  return <Component data={widgetData.data as never} title={widgetData.title} onAction={onAction} />;
}
