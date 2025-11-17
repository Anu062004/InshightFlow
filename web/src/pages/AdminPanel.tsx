import { useEffect, useState } from 'react';
import { CheckCircle, RefreshCw, Settings, XCircle } from 'lucide-react';
import AppShell from '../components/AppShell';
import { mutation, query } from '../graphqlClient';

type AdminEventsResponse = {
  events: {
    id: string;
    title: string;
    status: string;
    voteCount?: number;
  }[];
};

type AdminMarketsResponse = {
  markets: {
    id: string;
    eventId: string;
    resolved: boolean;
    winningOutcome?: boolean;
  }[];
};

export default function AdminPanel() {
  const [events, setEvents] = useState<AdminEventsResponse['events']>([]);
  const [markets, setMarkets] = useState<AdminMarketsResponse['markets']>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const [eventsRes, marketsRes] = await Promise.all([
      query<AdminEventsResponse>(`{ events { id title status voteCount } }`),
      query<AdminMarketsResponse>(`{ markets { id eventId resolved winningOutcome } }`),
    ]);

    if (eventsRes.error || marketsRes.error) {
      setError(eventsRes.error || marketsRes.error || null);
    } else {
      setEvents(eventsRes.data?.events ?? []);
      setMarkets(marketsRes.data?.markets ?? []);
      setError(null);
    }
    setLoading(false);
  }

  async function handleResolveMarket(marketId: string, winningOutcome: boolean) {
    await mutation(
      `
        mutation ResolveMarket($marketId: ID!, $winningOutcome: Boolean!) {
          resolveMarket(marketId: $marketId, winningOutcome: $winningOutcome) {
            id
            resolved
            winningOutcome
          }
        }
      `,
      { marketId, winningOutcome }
    );
    loadData();
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <AppShell loading={loading} error={error} stats={{ events: events.length }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-blue" />
            Admin Control
          </h1>
          <p className="text-sm text-slate-400">Orchestrate chains, markets, and dispute flows.</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm hover:bg-slate-700/80 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-4">Event Queue</h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm flex justify-between items-start"
              >
                <div>
                  <p className="font-medium text-white">{event.title}</p>
                  <p className="text-slate-400 mt-1">{event.voteCount ?? 0} votes</p>
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    event.status === 'VERIFIED' ? 'bg-emerald-500/80 text-slate-900' : 'bg-amber-400/80 text-slate-900'
                  }`}
                >
                  {event.status}
                </span>
              </div>
            ))}
            {!events.length && <div className="text-slate-500 text-sm">No events registered yet.</div>}
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-4">Prediction Markets</h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {markets.map((market) => (
              <div key={market.id} className="bg-slate-900/40 border border-slate-700 rounded-xl p-4 text-sm">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-white font-medium">Market {market.id.slice(0, 8)}...</p>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      market.resolved ? 'bg-emerald-500/70 text-slate-900' : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {market.resolved ? 'Resolved' : 'Active'}
                  </span>
                </div>
                {!market.resolved && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleResolveMarket(market.id, true)}
                      className="flex-1 flex items-center justify-center gap-1 bg-emerald-500/90 text-slate-900 rounded-lg py-1 hover:bg-emerald-400 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Resolve Yes
                    </button>
                    <button
                      onClick={() => handleResolveMarket(market.id, false)}
                      className="flex-1 flex items-center justify-center gap-1 bg-rose-500/90 text-white rounded-lg py-1 hover:bg-rose-400 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Resolve No
                    </button>
                  </div>
                )}
              </div>
            ))}
            {!markets.length && <div className="text-slate-500 text-sm">No markets active.</div>}
          </div>
        </div>
      </div>

      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 mt-6">
        <h3 className="text-lg font-semibold mb-4">Infrastructure</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          {[
            { label: 'GraphQL Service', value: 'Online', tone: 'text-emerald-300' },
            { label: 'AI Worker', value: 'Running', tone: 'text-emerald-300' },
            { label: 'Linera Localnet', value: 'Healthy', tone: 'text-emerald-300' },
          ].map((metric) => (
            <div key={metric.label} className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
              <p className="text-slate-400 text-xs uppercase tracking-wide">{metric.label}</p>
              <p className={`text-base font-semibold mt-1 ${metric.tone}`}>{metric.value}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

