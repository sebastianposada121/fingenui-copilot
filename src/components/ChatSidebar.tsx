import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Send, Trash2 } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { useCopilot } from '../hooks/useCopilot';

export function ChatSidebar() {
  const messages = useFinanceStore((s) => s.messages);
  const isGenerating = useFinanceStore((s) => s.isGenerating);
  const clearChat = useFinanceStore((s) => s.clearChat);
  const { sendPrompt } = useCopilot();

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isGenerating]);

  const submit = () => {
    if (!input.trim() || isGenerating) return;
    const value = input;
    setInput('');
    void sendPrompt(value);
  };

  return (
    <section className="lg:col-span-5 flex flex-col h-[780px] glass-panel rounded-2xl border border-line overflow-hidden shadow-xl">
      <div className="p-4 border-b border-line bg-slate-50/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gold-bg border border-amber-200 flex items-center justify-center text-gold-deep">
            <Box className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Copiloto GenUI</h3>
            <p className="text-[11px] text-ink-2">Asistente Conversacional Financiero</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          title="Limpiar Chat"
          className="text-ink-3 hover:text-ink transition text-xs cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gold text-white font-semibold rounded-br-none shadow-md shadow-gold/10'
                    : 'bg-slate-100 border border-line text-ink rounded-bl-none'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
              <span className="text-[10px] text-ink-3 font-mono mt-1 px-1">{msg.time}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {isGenerating && (
          <div className="flex items-start gap-2">
            <div className="bg-slate-100 border border-line rounded-2xl rounded-bl-none p-3 text-xs text-ink-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.4s]"></span>
              <span className="font-mono text-[11px] ml-1">Procesando JSON...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-line bg-white space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="relative"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe un gasto, pregunta de compra o reporte..."
            className="w-full py-3 pl-4 pr-12 rounded-xl bg-slate-50 border border-line text-xs text-ink placeholder-ink-3 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition font-sans"
          />
          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-gold hover:bg-gold-deep disabled:opacity-40 text-white font-extrabold transition flex items-center justify-center shadow-md cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="text-[10px] text-ink-2 font-mono text-center">
          Prueba: <span className="text-gold-deep font-semibold">"Gasté $120.000 en tenis"</span> o{' '}
          <span className="text-ice font-semibold">"¿Puedo comprar iPhone de $4.500.000?"</span>
        </p>
      </div>
    </section>
  );
}
