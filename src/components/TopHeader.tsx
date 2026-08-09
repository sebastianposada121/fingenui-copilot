import { FileCode2, Vault } from 'lucide-react';
import { useCurrencyFormatter, useFinanceStore } from '../store/useFinanceStore';

export function TopHeader() {
  const currentBalance = useFinanceStore((s) => s.currentBalance);
  const monthlyIncome = useFinanceStore((s) => s.monthlyIncome);
  const monthlyExpenses = useFinanceStore((s) => s.monthlyExpenses);
  const showJsonInspector = useFinanceStore((s) => s.showJsonInspector);
  const setShowJsonInspector = useFinanceStore((s) => s.setShowJsonInspector);
  const formatCurrency = useCurrencyFormatter();

  return (
    <header className="border-b border-line bg-white/90 sticky top-0 z-30 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold via-ice to-indigo-500 flex items-center justify-center shadow-md shadow-gold/20 text-white font-black text-xl shrink-0">
            <Vault className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-ink truncate">FinGenUI</span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded badge-peach hidden sm:inline">
                Enterprise Copilot
              </span>
            </div>
            <p className="text-[11px] text-ink-2 hidden sm:block truncate">
              Plataforma Generativa de Finanzas & Analítica On-Device
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-5 bg-slate-50 px-4 py-1.5 rounded-full border border-line shadow-inner">
          <div className="text-xs whitespace-nowrap">
            <span className="text-ink-2 font-medium">Balance Líquido:</span>
            <span className="font-mono font-bold text-gold-deep ml-1.5 text-sm">
              {formatCurrency(currentBalance)}
            </span>
          </div>
          <div className="w-px h-4 bg-line"></div>
          <div className="text-xs whitespace-nowrap">
            <span className="text-ink-2 font-medium">Ingresos:</span>
            <span className="font-mono font-bold text-ice ml-1.5">{formatCurrency(monthlyIncome)}</span>
          </div>
          <div className="w-px h-4 bg-line"></div>
          <div className="text-xs whitespace-nowrap">
            <span className="text-ink-2 font-medium">Egresos:</span>
            <span className="font-mono font-bold text-shrink ml-1.5">
              {formatCurrency(monthlyExpenses)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowJsonInspector(!showJsonInspector)}
            title="Ver Payload JSON de GenUI"
            className={`p-2 rounded-xl border text-xs font-mono shadow-sm transition flex items-center gap-1.5 cursor-pointer ${
              showJsonInspector
                ? 'bg-gold text-white border-gold'
                : 'bg-slate-50 hover:bg-slate-100 border-line text-ink-2'
            }`}
          >
            <FileCode2 className={`w-4 h-4 ${showJsonInspector ? 'text-white' : 'text-gold-deep'}`} />
            <span className="hidden sm:inline">JSON Inspector</span>
          </button>
        </div>
      </div>
    </header>
  );
}
