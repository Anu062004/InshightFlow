import { ReactNode } from 'react';
import Header from './Header';
import StatusBar from './StatusBar';

type AppShellProps = {
  children: ReactNode;
  loading?: boolean;
  error?: string | null;
  stats?: {
    events?: number;
  };
};

export default function AppShell({ children, loading, error, stats }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Header />
      <StatusBar stats={stats} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-100 p-4 rounded-md mb-6 shadow-lg shadow-red-900/30">
            <strong className="font-semibold">Error</strong>
            <div className="text-sm opacity-90 mt-1">{error}</div>
            <div className="text-xs opacity-70 mt-1">Check the GraphQL endpoint & backend service.</div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin h-10 w-10 border-4 border-brand-blue border-t-transparent rounded-full" />
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}

