import { useEffect, useMemo, useState } from 'react';
import { Award, TrendingDown, TrendingUp } from 'lucide-react';
import AppShell from '../components/AppShell';
import { query } from '../graphqlClient';

type ReputationResponse = {
  reputation: {
    user: string;
    score: number;
    history: number[];
  };
};

export default function Profile() {
  const walletAddress = useMemo(() => localStorage.getItem('wallet_address') || '0x0000...0000', []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reputation, setReputation] = useState<ReputationResponse['reputation']>({
    user: walletAddress,
    score: 0,
    history: [],
  });

  useEffect(() => {
    async function loadProfile() {
      const res = await query<ReputationResponse>(
        `
        query Profile($user: String!) {
          reputation(user: $user) {
            user
            score
            history
          }
        }
      `,
        { user: walletAddress }
      );

      if (res.error) {
        setError(res.error);
      } else if (res.data?.reputation) {
        setReputation(res.data.reputation);
      }
      setLoading(false);
    }

    loadProfile();
  }, [walletAddress]);

  const correctVotes = reputation.history.filter((value) => value > 0).length;
  const incorrectVotes = reputation.history.filter((value) => value < 0).length;

  return (
    <AppShell loading={loading} error={error} stats={{ events: undefined }}>
      <div className="space-y-6">
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="w-20 h-20 bg-brand-blue/20 rounded-full flex items-center justify-center">
            <Award className="w-10 h-10 text-brand-blue" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Wallet Address</p>
            <p className="font-mono text-lg text-white break-all">{reputation.user}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">Reputation</p>
            <p className="text-3xl font-semibold text-white mt-1">{reputation.score}</p>
            <p className="text-slate-400 text-sm mt-2">Trusted analyst tier</p>
          </div>
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">Correct Votes</p>
            <div className="flex items-center gap-2 mt-1 text-emerald-300 text-2xl font-semibold">
              <TrendingUp className="w-5 h-5" />
              {correctVotes}
            </div>
          </div>
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">Incorrect Votes</p>
            <div className="flex items-center gap-2 mt-1 text-rose-300 text-2xl font-semibold">
              <TrendingDown className="w-5 h-5" />
              {incorrectVotes}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Reputation History</h2>
            <span className="text-xs text-slate-400">Last {reputation.history.length} votes</span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {reputation.history.length ? (
              reputation.history.map((delta, idx) => (
                <div
                  key={`${delta}-${idx}`}
                  className="flex justify-between items-center bg-slate-900/40 border border-slate-700 rounded-xl px-4 py-2 text-sm"
                >
                  <span className="text-slate-400">Vote #{idx + 1}</span>
                  <span className={delta > 0 ? 'text-emerald-300' : 'text-rose-300'}>{delta > 0 ? `+${delta}` : delta}</span>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-500 py-6">No reputation history yet.</div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

