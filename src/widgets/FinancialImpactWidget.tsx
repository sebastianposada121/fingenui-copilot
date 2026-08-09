import { motion } from 'framer-motion';
import { Bot, ShoppingBag } from 'lucide-react';
import type { FinancialImpactData, RiskLevel } from '../types';
import { useCurrencyFormatter, useFinanceStore } from '../store/useFinanceStore';

interface Props {
  data: FinancialImpactData;
  title?: string;
  onAction?: (action: string, payload?: unknown) => void;
}

const RISK_META: Record<RiskLevel, { label: string; badge: string; dot: string }> = {
  safe: {
    label: 'Seguro / Viable',
    badge: 'bg-sky-50 border-sky-200 text-ice',
    dot: 'bg-ice animate-pulse',
  },
  moderate: {
    label: 'Precaución',
    badge: 'bg-amber-50 border-amber-200 text-amber-700',
    dot: 'bg-gold animate-pulse',
  },
  high: {
    label: 'Alto Riesgo',
    badge: 'bg-rose-50 border-rose-200 text-rose-700',
    dot: 'bg-shrink animate-pulse',
  },
};

export function FinancialImpactWidget({ data }: Props) {
  const currentBalance = useFinanceStore((s) => s.currentBalance);
  const formatCurrency = useCurrencyFormatter();
  const risk = RISK_META[data.riskLevel] ?? RISK_META.moderate;

  const postBalance = Math.max(0, currentBalance - data.price);
  const liquidityPct = currentBalance > 0 ? (data.price / currentBalance) * 100 : 0;
  const prePct = currentBalance > 0 ? Math.min(100, Math.max(0, (postBalance / currentBalance) * 100)) : 0;
  const postPct = Math.min(100, liquidityPct);
  const coverageWeeks = (postBalance / 1200000).toFixed(1);
  const savingsLabel = data.riskLevel === 'high' ? 'Comprometida' : 'Optima';
  const savingsColor = data.riskLevel === 'high' ? 'text-shrink' : 'text-ice';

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
            <span className="text-xs font-mono text-ink-2 uppercase">Simulación de Impacto Financiero</span>
            <h3 className="text-xl font-bold text-ink flex items-center gap-2 mt-0.5">
              <ShoppingBag className="w-5 h-5 text-gold" />
              {data.itemName}
            </h3>
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border flex items-center gap-2 shrink-0 ${risk.badge}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${risk.dot}`}></span>
            <span className="font-mono text-xs font-bold uppercase">{risk.label}</span>
          </div>
        </div>

        <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-line">
          <div className="flex justify-between items-center text-sm font-mono">
            <span className="text-ink-2">Precio del Producto:</span>
            <span className="text-gold-deep font-bold text-lg">{formatCurrency(data.price)}</span>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-ink-2">Balance Pre-Compra</span>
              <span className="text-ink">{formatCurrency(currentBalance)}</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-ice transition-all duration-500"
                style={{ width: `${prePct}%` }}
              ></div>
              <div
                className="h-full bg-gold transition-all duration-500"
                style={{ width: `${postPct}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-ink-2">Balance Post-Compra</span>
              <span className="text-gold-deep font-bold">{formatCurrency(postBalance)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-line text-center">
            <span className="text-[10px] text-ink-2 block uppercase font-mono">% Liquidez Usada</span>
            <span className="text-sm font-bold font-mono text-ink">{liquidityPct.toFixed(1)}%</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-line text-center">
            <span className="text-[10px] text-ink-2 block uppercase font-mono">Cobertura Fija</span>
            <span className="text-sm font-bold font-mono text-ink">{coverageWeeks}m</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-line text-center">
            <span className="text-[10px] text-ink-2 block uppercase font-mono">Capacidad Ahorro</span>
            <span className={`text-sm font-bold font-mono ${savingsColor}`}>{savingsLabel}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-start gap-3">
          <Bot className="w-5 h-5 text-ice mt-0.5 shrink-0" />
          <div>
            <h4 className="text-xs font-mono uppercase font-bold text-sky-800">
              Dictamen del Copiloto Financiero
            </h4>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">{data.aiRecommendation}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
