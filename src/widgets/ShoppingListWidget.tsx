import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCheck, ListChecks, TriangleAlert } from 'lucide-react';
import type { ShoppingItem, ShoppingListData } from '../types';
import { useCurrencyFormatter, useFinanceStore } from '../store/useFinanceStore';

interface Props {
  data: ShoppingListData;
  title?: string;
  onAction?: (action: string, payload?: unknown) => void;
}

export function ShoppingListWidget({ data }: Props) {
  const [items, setItems] = useState<ShoppingItem[]>(() =>
    (data.items ?? []).map((item) => ({ ...item, checked: item.checked ?? false }))
  );
  const formatCurrency = useCurrencyFormatter();

  const totalSelected = items.reduce(
    (acc, item) => acc + (item.checked ? item.estimatedPrice : 0),
    0
  );
  const overBudget = totalSelected > data.maxBudget;
  const progressPct = data.maxBudget > 0 ? Math.min(100, (totalSelected / data.maxBudget) * 100) : 0;

  const toggle = (index: number) =>
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );

  const handleConvert = () => {
    useFinanceStore.getState().convertListToExpense({ ...data, items });
    useFinanceStore.getState().resetWidget();
  };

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
            <span className="text-xs font-mono text-ink-2 uppercase">Lista de Compras Inteligente</span>
            <h3 className="text-xl font-bold text-ink flex items-center gap-2 mt-0.5">
              <ListChecks className="w-5 h-5 text-gold" />
              {data.title}
            </h3>
          </div>
          <div className="text-right font-mono shrink-0">
            <span className="text-xs text-ink-2 block">Presupuesto Límite</span>
            <span className="text-sm font-bold text-gold-deep">{formatCurrency(data.maxBudget)}</span>
          </div>
        </div>

        <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-line">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-ink-2">
              Total Seleccionado: <strong className="text-ink">{formatCurrency(totalSelected)}</strong>
            </span>
            <span
              className={`font-bold flex items-center gap-1 ${
                overBudget ? 'text-shrink' : 'text-ice'
              }`}
            >
              {overBudget && <TriangleAlert className="w-3.5 h-3.5" />}
              {overBudget ? '¡Excede Presupuesto!' : 'Dentro del Límite'}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${overBudget ? 'bg-shrink' : 'bg-gold'}`}
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {items.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-line hover:border-slate-300 transition"
            >
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggle(index)}
                  className="w-4 h-4 rounded border-slate-300 text-gold focus:ring-gold bg-white accent-amber-500 cursor-pointer"
                />
                <span className={`text-sm ${item.checked ? 'line-through text-ink-3' : 'text-ink'}`}>
                  {item.name}
                </span>
              </label>
              <span className="font-mono text-xs font-semibold text-ink-2">
                {formatCurrency(item.estimatedPrice)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleConvert}
            disabled={totalSelected <= 0}
            className="py-2.5 px-4 rounded-xl bg-gold hover:bg-gold-deep disabled:opacity-40 text-white font-bold text-xs transition flex items-center gap-2 shadow-md cursor-pointer disabled:cursor-not-allowed"
          >
            <CheckCheck className="w-4 h-4" />
            Registrar Lista Seleccionada como Egreso
          </button>
        </div>
      </div>
    </motion.div>
  );
}
