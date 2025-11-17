import { useEffect, useMemo, useState } from 'react';
import AppShell from '../components/AppShell';
import EventCard, { EventItem } from '../components/EventCard';
import { query } from '../graphqlClient';

type EventsResponse = {
  events: Array<{
    id: string;
    title: string;
    summary: string;
    status: string;
    voteCount: number;
    aiConfidence: number;
  }>;
};

const STATUS_FILTERS = ['ALL', 'PENDING', 'VERIFIED', 'DISPUTED'];

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confidenceFilter, setConfidenceFilter] = useState(0);

  async function loadEvents() {
    setLoading(true);
    const res = await query<EventsResponse>(`
      query EventsList {
        events {
          id
          title
          summary
          status
          voteCount
          aiConfidence
        }
      }
    `);

    if (res.error) {
      setError(res.error);
      setEvents([]);
    } else {
      // Map the response to EventItem format
      setEvents((res.data?.events ?? []).map(e => ({
        id: e.id,
        title: e.title,
        summary: e.summary,
        status: e.status,
        voteCount: e.voteCount,
        confidence: e.aiConfidence, // Map aiConfidence to confidence for EventCard
      })));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const statusMatch = statusFilter === 'ALL' || event.status === statusFilter;
      const confidence = Math.round((event.aiConfidence ?? 0) * 100);
      const confidenceMatch = confidence >= confidenceFilter;
      return statusMatch && confidenceMatch;
    });
  }, [events, statusFilter, confidenceFilter]);

  const skeletons = Array.from({ length: 4 }, (_, index) => index);

  return (
    <AppShell loading={loading} error={error} stats={{ events: events.length }}>
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3 bg-slate-800/60 border border-slate-700/70 rounded-xl p-5 space-y-6 h-fit">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wide mb-2">Status</h2>
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    statusFilter === status ? 'bg-brand-blue text-slate-900' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wide mb-2">AI Confidence</h2>
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={100}
                value={confidenceFilter}
                onChange={(e) => setConfidenceFilter(Number(e.target.value))}
                className="w-full accent-brand-blue"
              />
              <div className="text-xs text-slate-400">Min confidence: <span className="text-slate-100">{confidenceFilter}%</span></div>
            </div>
          </div>

          <button
            onClick={loadEvents}
            className="w-full bg-slate-700 hover:bg-slate-600 transition-colors text-sm py-2 rounded-lg"
          >
            Refresh Feed
          </button>
        </aside>

        <section className="lg:col-span-9 space-y-5">
          {loading ? (
            <div className="grid gap-4">
              {skeletons.map((s) => (
                <div
                  key={s}
                  className="h-32 rounded-xl bg-slate-800/50 border border-slate-700/60 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onView={(e) => window.location.href = `/event/${e.id}`}
                  onVote={(e) => window.location.href = `/event/${e.id}`}
                />
              ))}
              {!filteredEvents.length && (
                <div className="col-span-full bg-slate-800/50 border border-dashed border-slate-700/70 rounded-xl p-8 text-center text-slate-400">
                  No events match the current filters.
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

