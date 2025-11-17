import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import AppShell from '../components/AppShell';
import { query, mutation } from '../graphqlClient';

type MarketData = {
  market: {
    id: string;
    eventId: string;
    outcomeQuestion: string;
    deadline: string;
    yesPool: string;
    noPool: string;
    liquidity: string;
    resolved: boolean;
    winningOutcome: boolean | null;
  };
};

export default function MarketPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [betOutcome, setBetOutcome] = useState<boolean | null>(null);
  const [betAmount, setBetAmount] = useState('10');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [market, setMarket] = useState<MarketData['market'] | null>(null);

  async function loadMarket() {
    setLoading(true);
    const res = await query<MarketData>(`
      query GetMarket($id: ID!) {
        market(id: $id) {
          id
          eventId
          outcomeQuestion
          deadline
          yesPool
          noPool
          liquidity
          resolved
          winningOutcome
        }
      }
    `, { id });

    if (res.error) {
      setError(res.error);
    } else {
      setMarket(res.data?.market || null);
    }
    setLoading(false);
  }

  const handleBet = async () => {
    if (betOutcome === null || !id) return;

    const res = await mutation(`
      mutation PlaceBet($marketId: ID!, $outcome: Boolean!, $amount: String!) {
        placeBet(marketId: $marketId, outcome: $outcome, amount: $amount) {
          marketId
          outcome
          amount
        }
      }
    `, {
      marketId: id,
      outcome: betOutcome,
      amount: betAmount,
    });

    if (res.error) {
      setError(res.error);
    } else {
      setBetOutcome(null);
      setBetAmount('10');
      loadMarket();
    }
  };

  useEffect(() => {
    loadMarket();
    const interval = setInterval(loadMarket, 3000);
    return () => clearInterval(interval);
  }, [id]);

  if (!market && !loading) {
    return (
      <AppShell loading={false} error="Market not found">
        <div className="text-center py-12 text-slate-400">Market not found</div>
      </AppShell>
    );
  }

  const yesPool = parseInt(market?.yesPool || '0');
  const noPool = parseInt(market?.noPool || '0');
  const totalPool = yesPool + noPool;
  const yesOdds = totalPool > 0 ? (noPool / totalPool) : 0.5;
  const noOdds = totalPool > 0 ? (yesPool / totalPool) : 0.5;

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
          <h1 className="text-3xl font-bold mb-4 text-slate-100">
            {market?.outcomeQuestion || 'Loading...'}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-4">
              <div className="text-sm text-slate-400">Yes Pool</div>
              <div className="text-2xl font-bold text-emerald-300">{yesPool}</div>
              <div className="text-sm text-slate-400 mt-1">
                Odds: {(yesOdds * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-rose-500/20 border border-rose-500/30 rounded-lg p-4">
              <div className="text-sm text-slate-400">No Pool</div>
              <div className="text-2xl font-bold text-rose-300">{noPool}</div>
              <div className="text-sm text-slate-400 mt-1">
                Odds: {(noOdds * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-brand-blue/20 border border-brand-blue/30 rounded-lg p-4">
              <div className="text-sm text-slate-400">Total Liquidity</div>
              <div className="text-2xl font-bold text-brand-blue">{totalPool}</div>
            </div>
          </div>

          {market?.resolved && (
            <div className={`p-4 rounded-lg mb-6 ${
              market.winningOutcome
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                : 'bg-rose-500/20 border border-rose-500/40 text-rose-200'
            }`}>
              <div className="font-semibold">
                Market Resolved: {market.winningOutcome ? 'Yes' : 'No'}
              </div>
            </div>
          )}

          {!market?.resolved && (
            <div className="border border-slate-700/60 rounded-xl p-6 bg-slate-800/40">
              <h3 className="text-lg font-semibold mb-4 text-slate-100">Place Bet</h3>
              <div className="flex space-x-4 mb-4">
                <button
                  onClick={() => setBetOutcome(true)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    betOutcome === true
                      ? 'border-emerald-400 bg-emerald-500/20'
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <TrendingUp className="w-6 h-6 mx-auto mb-2 text-slate-200" />
                  <div className="font-semibold text-slate-100">Yes</div>
                  <div className="text-sm text-slate-400">{(yesOdds * 100).toFixed(1)}% odds</div>
                </button>
                <button
                  onClick={() => setBetOutcome(false)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    betOutcome === false
                      ? 'border-rose-400 bg-rose-500/20'
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <TrendingDown className="w-6 h-6 mx-auto mb-2 text-slate-200" />
                  <div className="font-semibold text-slate-100">No</div>
                  <div className="text-sm text-slate-400">{(noOdds * 100).toFixed(1)}% odds</div>
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-slate-300">
                  Bet Amount
                </label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-700/50 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  min="1"
                />
              </div>
              <button
                onClick={handleBet}
                disabled={betOutcome === null}
                className="w-full px-4 py-2 bg-brand-green text-slate-900 font-semibold rounded-lg hover:bg-emerald-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Place Bet
              </button>
            </div>
          )}
        </div>
      </AppShell>
    );
  }

