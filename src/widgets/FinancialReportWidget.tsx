import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import type { FinancialReportData } from '../types';
import { useCurrencyFormatter } from '../store/useFinanceStore';

interface Props {
  data: FinancialReportData;
  title?: string;
  onAction?: (action: string, payload?: unknown) => void;
}

export function FinancialReportWidget({ data }: Props) {
  const formatCurrency = useCurrencyFormatter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5"
    >
      <div className="p-6 rounded-2xl bg-card border border-line shadow-card space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-ink-2 uppercase">Dashboard Analítico de Finanzas</span>
            <h3 className="text-xl font-bold text-ink mt-0.5">{data.periodTitle}</h3>
          </div>
          <span className="px-3 py-1 rounded-full badge-sky text-xs font-mono font-semibold shrink-0">
            Análisis Dinámico IA
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-line">
            <span className="text-[11px] text-ink-2 block font-mono">Total Gastado</span>
            <span className="text-lg font-mono font-extrabold text-shrink">
              {formatCurrency(data.totalExpenses)}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-line">
            <span className="text-[11px] text-ink-2 block font-mono">Ahorro Generado</span>
            <span className="text-lg font-mono font-extrabold text-ice">
              {formatCurrency(data.netSavings)}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-line">
            <span className="text-[11px] text-ink-2 block font-mono">Gasto Diario Prom.</span>
            <span className="text-lg font-mono font-bold text-gold-deep">
              {formatCurrency(data.dailyAverage)}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-line space-y-3">
          <h4 className="text-xs font-mono uppercase text-ink-2">Desglose por Categorías</h4>
          <div className="space-y-2.5">
            {(data.categories ?? []).map((cat, idx) => (
              <div key={`${cat.name}-${idx}`} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-ink flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    ></span>
                    {cat.name}
                  </span>
                  <span className="text-ink-2">
                    <strong className="text-ink">{formatCurrency(cat.amount)}</strong> ({cat.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-mono uppercase text-ink-2">Recomendaciones & Insights Financieros</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(data.insights ?? []).map((insight, idx) => (
              <div
                key={`${insight.slice(0, 24)}-${idx}`}
                className="p-3 rounded-xl bg-warn-bg/50 border border-amber-200/80 text-xs text-slate-700 flex items-start gap-2"
              >
                <Lightbulb className="w-4 h-4 text-gold-deep mt-0.5 shrink-0" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
