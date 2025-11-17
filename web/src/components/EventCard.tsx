import clsx from 'clsx';

export type EventItem = {
  id: string;
  title: string;
  summary: string;
  status: string;
  voteCount?: number;
  votes?: number;
  confidence?: number;
};

type Props = {
  event: EventItem;
  onView?: (event: EventItem) => void;
  onVote?: (event: EventItem) => void;
};

export default function EventCard({ event, onView, onVote }: Props) {
  const confidence = Math.round((event.confidence ?? 0) * 100);
  const voteCount = event.voteCount ?? 0;

  const statusClass = clsx(
    'px-2 py-1 text-xs rounded font-semibold tracking-wide',
    {
      'bg-emerald-500/90 text-slate-900': event.status === 'VERIFIED',
      'bg-amber-400/90 text-slate-900': event.status === 'PENDING',
      'bg-rose-500/90 text-white': event.status === 'DISPUTED',
    }
  );

  return (
    <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-5 shadow-lg shadow-black/20 transition-transform duration-200 hover:-translate-y-0.5 hover:border-brand-blue/40">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h3 className="text-slate-100 font-semibold text-lg">{event.title}</h3>
          <p className="text-slate-400 text-sm mt-2 line-clamp-3">{event.summary}</p>
        </div>
        <div className="text-right">
          <div className={statusClass}>{event.status}</div>
          <div className="text-xs text-slate-400 mt-2">{voteCount} votes</div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-300">
          <div>
            AI Confidence:{' '}
            <span className="font-semibold text-brand-blue">{confidence}%</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onView?.(event)}
              className="px-4 py-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-600 transition-colors text-sm"
            >
              View
            </button>
            <button
              onClick={() => onVote?.(event)}
              className="px-4 py-1.5 rounded-lg bg-brand-green text-slate-900 font-medium hover:bg-emerald-300 transition-colors text-sm"
            >
              Vote
            </button>
          </div>
      </div>
    </div>
  );
}

