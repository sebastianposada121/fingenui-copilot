import { AnimatePresence, motion } from 'framer-motion';
import { FileCode2, X } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';

export function JsonInspector() {
  const open = useFinanceStore((s) => s.showJsonInspector);
  const setOpen = useFinanceStore((s) => s.setShowJsonInspector);
  const activeWidget = useFinanceStore((s) => s.activeWidget);

  const json = activeWidget
    ? JSON.stringify(activeWidget, null, 2)
    : '// No hay widget activo actualmente en el Canvas';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-y-0 right-0 max-w-md w-full bg-white border-l border-line shadow-2xl z-50 flex flex-col"
        >
          <div className="p-4 border-b border-line flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-gold-deep" />
              <h3 className="text-sm font-bold font-mono text-ink">GenUI JSON Inspector</h3>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-ink-3 hover:text-ink cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <p className="text-xs text-ink-2">
              Este es el payload en formato JSON emitido por el modelo de IA. El{' '}
              <strong className="text-ink">WidgetRegistry</strong> instancia el componente React
              dinámico mapeando este esquema a la clave <code className="font-mono">type</code>.
            </p>

            <pre className="p-4 rounded-xl bg-slate-900 text-sky-300 border border-slate-800 text-[11px] font-mono overflow-x-auto leading-relaxed shadow-inner whitespace-pre-wrap break-words">
              {json}
            </pre>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
