import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';

export function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="py-16 text-center space-y-4"
    >
      <div className="inline-block relative">
        <div className="w-16 h-16 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
        <Cpu className="absolute inset-0 m-auto text-gold text-xl animate-pulse w-6 h-6" />
      </div>
      <p className="text-ink font-mono text-sm animate-pulse">
        Sintetizando componente GenUI a partir del lenguaje natural...
      </p>
      <p className="text-xs text-ink-2">Gemini Nano / Schema JSON Transformation in progress</p>
    </motion.div>
  );
}
