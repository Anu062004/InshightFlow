import { useEffect, useMemo, useState } from 'react';

type Status = 'online' | 'degraded' | 'offline';

type StatusBarProps = {
  stats?: {
    events?: number;
  };
};

const endpoint = import.meta.env.VITE_LINERA_GRAPHQL_URL || 'http://localhost:4000/graphql';

function resolveHealthUrl() {
  try {
    const url = new URL(endpoint);
    url.pathname = '/health';
    return url.toString();
  } catch {
    return '';
  }
}

const healthUrl = resolveHealthUrl();

export default function StatusBar({ stats }: StatusBarProps) {
  const [status, setStatus] = useState<Status>('offline');
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function ping() {
      if (!healthUrl) {
        setStatus('offline');
        return;
      }

      const start = performance.now();
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(healthUrl, { signal: controller.signal });
        clearTimeout(timeout);

        if (!isMounted) return;

        const duration = Math.round(performance.now() - start);
        setLatency(duration);
        if (!res.ok) {
          setStatus('degraded');
          return;
        }
        setStatus(duration < 250 ? 'online' : 'degraded');
      } catch (err) {
        if (!isMounted) return;
        setStatus('offline');
        setLatency(null);
      }
    }

    ping();
    const interval = setInterval(ping, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const statusLabel = useMemo(() => {
    switch (status) {
      case 'online':
        return 'Connected';
      case 'degraded':
        return 'Degraded';
      default:
        return 'Offline';
    }
  }, [status]);

  const statusColor = {
    online: 'bg-emerald-400 shadow-emerald-400/30',
    degraded: 'bg-amber-400 shadow-amber-400/30',
    offline: 'bg-rose-500 shadow-rose-500/40',
  }[status];

  return (
    <div className="bg-slate-900/60 border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-2 text-xs text-slate-400 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full shadow-lg ${statusColor}`} />
          <div>
            Node:
            <span className="text-slate-100 font-medium ml-1">{statusLabel}</span>
          </div>
          {typeof latency === 'number' && (
            <div className="ml-4">
              Latency: <span className="text-slate-100">{latency}ms</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4">
          <div>
            Events live: <span className="text-slate-100">{stats?.events ?? '—'}</span>
          </div>
          <div>
            Endpoint:
            <span className="text-slate-100 ml-1">{endpoint || 'Not configured'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

