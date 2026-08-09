import { useEffect, type ReactNode } from 'react';
import { IntlProvider } from 'react-intl';
import { TopHeader } from './components/TopHeader';
import { GenUICanvas } from './components/GenUICanvas';
import { LedgerTable } from './components/LedgerTable';
import { ChatSidebar } from './components/ChatSidebar';
import { JsonInspector } from './components/JsonInspector';
import { useFinanceStore } from './store/useFinanceStore';
import { detectEngineMode } from './ai/useGenAI';

function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useFinanceStore((s) => s.locale);
  return (
    <IntlProvider key={locale} locale={locale} defaultLocale="es">
      {children}
    </IntlProvider>
  );
}

export default function App() {
  useEffect(() => {
    useFinanceStore.getState().setAiMode(detectEngineMode());
  }, []);

  return (
    <I18nProvider>
      <div className="min-h-full flex flex-col">
        <TopHeader />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 flex flex-col space-y-6 min-w-0">
            <GenUICanvas />
            <LedgerTable />
          </section>

          <ChatSidebar />
        </main>

        <JsonInspector />
      </div>
    </I18nProvider>
  );
}
