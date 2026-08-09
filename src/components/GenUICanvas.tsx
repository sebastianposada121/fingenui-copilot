import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { DynamicWidgetHost } from './WidgetRegistry';
import { EmptyCanvasState } from './EmptyCanvasState';
import { LoadingState } from './LoadingState';
import { useCopilot } from '../hooks/useCopilot';

export function GenUICanvas() {
  const activeWidget = useFinanceStore((s) => s.activeWidget);
  const isGenerating = useFinanceStore((s) => s.isGenerating);
  const resetWidget = useFinanceStore((s) => s.resetWidget);
  const { sendPrompt } = useCopilot();

  return (
    <div className="glass-panel rounded-2xl p-6 relative min-h-[490px] flex flex-col border border-line shadow-xl overflow-hidden">
      <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gold animate-pulse"></div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-2 font-mono">
            GenUI Canvas Engine //{' '}
            <span className="text-gold-deep">
              {activeWidget ? activeWidget.title : 'Workspace de Finanzas'}
            </span>
          </h2>
        </div>

        <AnimatePresence>
          {activeWidget && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-2"
            >
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase badge-sky">
                {activeWidget.type}
              </span>
              <button
                onClick={resetWidget}
                className="text-xs text-ink-2 hover:text-ink transition flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Limpiar Canvas
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {isGenerating ? (
            <LoadingState key="loading" />
          ) : activeWidget ? (
            <motion.div key={activeWidget.type} className="w-full">
              <DynamicWidgetHost widgetData={activeWidget} onAction={(action) => action === 'cancel' && resetWidget()} />
            </motion.div>
          ) : (
            <EmptyCanvasState key="empty" onPrompt={sendPrompt} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
