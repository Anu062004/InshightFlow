import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import AppShell from '../components/AppShell';
import { query, mutation } from '../graphqlClient';

type EventData = {
  event: {
    id: string;
    title: string;
    summary: string;
    createdAt: string;
    sources: Array<{ url: string; text: string; confidence: number }>;
    aiConfidence: number;
    status: string;
    votes: Array<{ voter: string; vote: boolean; stake: string; timestamp: string }>;
    voteCount: number;
  };
};

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [voteValue, setVoteValue] = useState<boolean | null>(null);
  const [stakeAmount, setStakeAmount] = useState('10');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<EventData['event'] | null>(null);

  async function loadEvent() {
    setLoading(true);
    const res = await query<EventData>(`
      query GetEvent($id: ID!) {
        event(id: $id) {
          id
          title
          summary
          createdAt
          sources {
            url
            text
            confidence
          }
          aiConfidence
          status
          votes {
            voter
            vote
            stake
            timestamp
          }
          voteCount
        }
      }
    `, { id });

    if (res.error) {
      setError(res.error);
    } else {
      setEvent(res.data?.event || null);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadEvent();
    const interval = setInterval(loadEvent, 3000);
    return () => clearInterval(interval);
  }, [id]);

  const walletAddress = localStorage.getItem('wallet_address');

  const handleVote = async () => {
    if (!walletAddress || voteValue === null || !id) return;

    const res = await mutation(`
      mutation CastVote($eventId: ID!, $voter: String!, $vote: Boolean!, $stake: String!) {
        castVote(eventId: $eventId, voter: $voter, vote: $vote, stake: $stake) {
          eventId
          voter
          vote
          stake
        }
      }
    `, {
      eventId: id,
      voter: walletAddress,
      vote: voteValue,
      stake: stakeAmount,
    });

    if (res.error) {
      setError(res.error);
    } else {
      setVoteValue(null);
      loadEvent();
    }
  };

  const handleResolve = async (result: boolean) => {
    if (!id) return;

    const res = await mutation(`
      mutation ResolveEvent($eventId: ID!, $result: Boolean!) {
        resolveEvent(eventId: $eventId, result: $result) {
          id
          status
        }
      }
    `, {
      eventId: id,
      result,
    });

    if (res.error) {
      setError(res.error);
    } else {
      loadEvent();
    }
  };

  if (!event && !loading) {
    return (
      <AppShell loading={false} error="Event not found">
        <div className="text-center py-12 text-slate-400">Event not found</div>
      </AppShell>
    );
  }

  const yesVotes = event?.votes.filter((v) => v.vote).length || 0;
  const noVotes = event?.votes.filter((v) => !v.vote).length || 0;
  const totalStake = event?.votes.reduce((sum, v) => sum + parseInt(v.stake), 0) || 0;

  return (
    <AppShell loading={loading} error={error}>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/')}
          className="text-brand-blue hover:text-brand-green transition-colors"
        >
          ← Back to Events
        </button>

        <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-slate-100">{event?.title || 'Loading...'}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              event?.status === 'VERIFIED' ? 'bg-emerald-500/90 text-slate-900' :
              event?.status === 'DISPUTED' ? 'bg-rose-500/90 text-white' :
              'bg-amber-400/90 text-slate-900'
            }`}>
              {event?.status || 'PENDING'}
            </span>
          </div>

          <p className="text-slate-300 mb-6">{event?.summary || ''}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <div className="text-sm text-slate-400">AI Confidence</div>
              <div className="text-2xl font-bold text-brand-blue">
                {event ? (event.aiConfidence * 100).toFixed(0) : 0}%
              </div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <div className="text-sm text-slate-400">Total Votes</div>
              <div className="text-2xl font-bold text-slate-100">{event?.voteCount || 0}</div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <div className="text-sm text-slate-400">Total Staked</div>
              <div className="text-2xl font-bold text-slate-100">{totalStake}</div>
            </div>
          </div>

          {/* AI Explanation Panel */}
          {event && (
            <>
              <div className="bg-brand-blue/20 border border-brand-blue/30 rounded-lg p-4 mb-6">
                <h3 className="font-semibold mb-2 text-slate-100">AI Analysis</h3>
                <p className="text-sm text-slate-300">
                  Based on {event.sources.length} sources, the AI has calculated a confidence score of{' '}
                  {(event.aiConfidence * 100).toFixed(0)}%. The sources show{' '}
                  {event.aiConfidence > 0.7 ? 'strong' : event.aiConfidence > 0.5 ? 'moderate' : 'weak'}{' '}
                  agreement on the veracity of this claim.
                </p>
              </div>

              {/* Sources */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-100">Sources</h3>
                <div className="space-y-3">
                  {event.sources.map((source, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-600 rounded-lg p-4 bg-slate-700/30"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-blue hover:text-brand-green transition-colors flex items-center"
                        >
                          {source.url}
                          <ExternalLink className="w-4 h-4 ml-1" />
                        </a>
                        <span className="text-sm text-slate-400">
                          {(source.confidence * 100).toFixed(0)}% confidence
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm">{source.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Vote Widget */}
          {walletAddress && event?.status === 'PENDING' && (
            <div className="border border-slate-700/60 rounded-xl p-6 mb-6 bg-slate-800/40">
              <h3 className="text-lg font-semibold mb-4 text-slate-100">Cast Your Vote</h3>
              <div className="flex space-x-4 mb-4">
                <button
                  onClick={() => setVoteValue(true)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    voteValue === true
                      ? 'border-emerald-400 bg-emerald-500/20'
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <CheckCircle className="w-6 h-6 mx-auto mb-2 text-slate-200" />
                  <div className="font-semibold text-slate-100">True</div>
                </button>
                <button
                  onClick={() => setVoteValue(false)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    voteValue === false
                      ? 'border-rose-400 bg-rose-500/20'
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <XCircle className="w-6 h-6 mx-auto mb-2 text-slate-200" />
                  <div className="font-semibold text-slate-100">False</div>
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-slate-300">
                  Stake Amount
                </label>
                <input
                  type="number"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-700/50 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  min="1"
                />
              </div>
              <button
                onClick={handleVote}
                disabled={voteValue === null}
                className="w-full px-4 py-2 bg-brand-green text-slate-900 font-semibold rounded-lg hover:bg-emerald-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Vote
              </button>
            </div>
          )}

          {/* Vote Results */}
          {event && event.votes.length > 0 && (
            <div className="border border-slate-700/60 rounded-xl p-6 bg-slate-800/40">
              <h3 className="text-lg font-semibold mb-4 text-slate-100">Vote Results</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-4">
                  <div className="text-sm text-slate-400">True Votes</div>
                  <div className="text-2xl font-bold text-emerald-300">{yesVotes}</div>
                </div>
                <div className="bg-rose-500/20 border border-rose-500/30 rounded-lg p-4">
                  <div className="text-sm text-slate-400">False Votes</div>
                  <div className="text-2xl font-bold text-rose-300">{noVotes}</div>
                </div>
              </div>
              <div className="space-y-2">
                {event.votes.map((vote, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-2 bg-slate-700/30 rounded border border-slate-600"
                  >
                    <span className="text-sm text-slate-300">
                      {vote.voter.slice(0, 10)}...{vote.voter.slice(-8)}
                    </span>
                    <div className="flex items-center space-x-2">
                      {vote.vote ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span className="text-sm font-medium text-slate-200">{vote.stake} tokens</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Actions */}
          {event?.status === 'PENDING' && (
            <div className="flex space-x-4">
              <button
                onClick={() => handleResolve(true)}
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-400 transition-colors"
              >
                Resolve as True
              </button>
              <button
                onClick={() => handleResolve(false)}
                className="px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-400 transition-colors"
              >
                Resolve as False
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

