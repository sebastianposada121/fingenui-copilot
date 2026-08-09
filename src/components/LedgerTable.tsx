import { motion } from 'framer-motion';
import { BookMarked } from 'lucide-react';
import { useCurrencyFormatter, useFinanceStore } from '../store/useFinanceStore';

export function LedgerTable() {
  const transactions = useFinanceStore((s) => s.transactions);
  const formatCurrency = useCurrencyFormatter();
  const reversed = [...transactions].reverse();

  return (
    <div className="glass-panel rounded-2xl p-5 border border-line space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase font-bold text-ink-2 flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-gold-deep" />
          Libro Mayor de Transacciones
        </h3>
        <span className="text-xs font-mono text-ink-2">{transactions.length} registros</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="text-ink-2 border-b border-line uppercase">
            <tr>
              <th className="pb-2 pr-3">Fecha</th>
              <th className="pb-2 pr-3">Categoría</th>
              <th className="pb-2 pr-3">Descripción</th>
              <th className="pb-2 text-right">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reversed.map((tx) => (
              <motion.tr
                key={tx.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="hover:bg-slate-50 transition"
              >
                <td className="py-2.5 text-ink-2 pr-3">{tx.date}</td>
                <td className="py-2.5 pr-3">
                  <span className="px-2 py-0.5 rounded text-[10px] badge-ice whitespace-nowrap">
                    {tx.category}
                  </span>
                </td>
                <td className="py-2.5 text-ink font-sans pr-3">{tx.description}</td>
                <td
                  className={`py-2.5 text-right font-bold whitespace-nowrap ${
                    tx.type === 'expense' ? 'text-shrink' : 'text-ice'
                  }`}
                >
                  {tx.type === 'expense' ? '-' : '+'}
                  {formatCurrency(tx.amount)}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
