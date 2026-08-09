import { motion } from 'framer-motion';
import { ChartPie, Laptop, ReceiptText, ShoppingCart, WandSparkles } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';

const QUICK_PROMPTS = [
  {
    label: '"Gasté $45.000 en supermercado"',
    prompt: 'Gasté $45.000 en el supermercado',
    icon: ReceiptText,
    tone: 'text-gold-deep',
    hover: 'hover:border-gold hover:text-gold-deep hover:bg-gold-bg',
  },
  {
    label: '"¿Puedo comprar laptop de $2.500.000?"',
    prompt: 'Quiero comprar una laptop de $2.500.000 en Amazon, ¿puedo?',
    icon: Laptop,
    tone: 'text-ice',
    hover: 'hover:border-ice hover:text-ice hover:bg-ice-soft',
  },
  {
    label: '"Lista de compras cena ($30)"',
    prompt: 'Crea una lista de compras para la cena con presupuesto de $30',
    icon: ShoppingCart,
    tone: 'text-gold-deep',
    hover: 'hover:border-gold hover:text-gold-deep hover:bg-gold-bg',
  },
  {
    label: '"Reporte de gastos por categoría"',
    prompt: 'Dame un reporte detallado de mis gastos por categoría',
    icon: ChartPie,
    tone: 'text-ice',
    hover: 'hover:border-ice hover:text-ice hover:bg-ice-soft',
  },
];

export function EmptyCanvasState({ onPrompt }: { onPrompt: (prompt: string) => void }) {
  const isGenerating = useFinanceStore((s) => s.isGenerating);

  if (isGenerating) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
      className="py-10 text-center space-y-6 my-auto"
    >
      <div className="w-20 h-20 mx-auto rounded-3xl bg-gold-bg border border-amber-200 flex items-center justify-center text-gold-deep shadow-sm">
        <WandSparkles className="w-9 h-9" />
      </div>
      <div className="max-w-md mx-auto space-y-2">
        <h3 className="text-xl font-extrabold text-ink">Lienzo GenUI Listo</h3>
        <p className="text-ink-2 text-xs leading-relaxed">
          Haz una consulta al copiloto financiero a la derecha. El motor sintetizará{' '}
          <strong className="text-gold-deep">componentes dinámicos e interactivos</strong> adaptados a
          tu contexto.
        </p>
      </div>

      <div className="pt-2 flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
        {QUICK_PROMPTS.map(({ label, prompt, icon: Icon, tone, hover }) => (
          <button
            key={label}
            onClick={() => onPrompt(prompt)}
            className={`px-3 py-1.5 rounded-xl bg-slate-50 border border-line text-xs text-ink-2 transition flex items-center gap-1.5 shadow-sm cursor-pointer ${hover}`}
          >
            <Icon className={`w-3.5 h-3.5 ${tone}`} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
