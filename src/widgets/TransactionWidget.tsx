import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCheck,
  X,
} from "lucide-react";
import type { TransactionData } from "../types";
import {
  confirmTransaction,
  useCurrencyFormatter,
  useFinanceStore,
} from "../store/useFinanceStore";

interface Props {
  data: TransactionData;
  title?: string;
  onAction?: (action: string, payload?: unknown) => void;
}

export function TransactionWidget({ data, onAction }: Props) {
  const currentBalance = useFinanceStore((s) => s.currentBalance);
  const formatCurrency = useCurrencyFormatter();
  const isExpense = data.transactionType === "expense";
  const delta = isExpense ? -data.amount : data.amount;
  const newBalance = currentBalance + delta;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div className="p-6 rounded-2xl bg-card border border-line shadow-card space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                isExpense
                  ? "bg-shrink-bg text-shrink border-rose-200"
                  : "bg-ice-soft text-ice border-sky-200"
              }`}
            >
              {isExpense ? (
                <ArrowUpRight className="w-6 h-6" />
              ) : (
                <ArrowDownLeft className="w-6 h-6" />
              )}
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-ink-2">
                {isExpense ? "Registro de Egreso" : "Registro de Ingreso"}
              </span>
              <h3 className="text-xl font-bold text-ink">{data.description}</h3>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold badge-peach shrink-0">
            {data.category}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-line">
          <div>
            <span className="text-xs text-ink-2 block mb-1">
              Monto Identificado
            </span>
            <span
              className={`text-2xl font-mono font-extrabold ${
                isExpense ? "text-shrink" : "text-gold"
              }`}
            >
              {isExpense ? "-" : "+"}
              {formatCurrency(data.amount)}
            </span>
          </div>
          <div>
            <span className="text-xs text-ink-2 block mb-1">
              Nuevo Balance Estimado
            </span>
            <span className="text-2xl font-mono font-bold text-ink">
              {formatCurrency(newBalance)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-2 font-mono pt-1">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-gold" />
            Fecha: <span className="text-ink">{data.date ?? "Hoy"}</span>
          </span>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => confirmTransaction(data)}
            className="flex-1 py-3 px-4 rounded-xl bg-gold hover:bg-gold-deep text-white font-extrabold text-sm shadow-md shadow-gold/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Confirmar y Registrar en Libro Mayor
          </button>
          <button
            onClick={() => onAction?.("cancel")}
            className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <X className="w-4 h-4" />
              Cancelar
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
