import { useState } from 'react';
import { Wallet } from 'lucide-react';

export default function WalletConnect() {
  const [address, setAddress] = useState<string | null>(localStorage.getItem('wallet_address'));
  const [showModal, setShowModal] = useState(false);

  const mockWallets = [
    { name: 'Wallet A', address: '0x1234...5678' },
    { name: 'Wallet B', address: '0xabcd...efgh' },
    { name: 'Wallet C', address: '0x9876...5432' },
  ];

  const connectWallet = (wallet: typeof mockWallets[0]) => {
    setAddress(wallet.address);
    localStorage.setItem('wallet_address', wallet.address);
    setShowModal(false);

    fetch('http://localhost:5000/faucet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: wallet.address }),
    }).catch(console.error);
  };

  const disconnect = () => {
    setAddress(null);
    localStorage.removeItem('wallet_address');
  };

  if (address) {
    return (
      <div className="flex items-center gap-3 bg-slate-900/40 border border-slate-700 rounded-full px-3 py-1.5">
        <span className="text-xs text-slate-300 font-mono">{address}</span>
        <button
          onClick={disconnect}
          className="text-xs text-rose-300 hover:text-rose-200 transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-brand-blue text-slate-900 font-medium rounded-full hover:bg-sky-300 transition-colors shadow-lg shadow-brand-blue/30"
      >
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-semibold text-white">Select a wallet</h3>
            <div className="space-y-3">
              {mockWallets.map((wallet) => (
                <button
                  key={wallet.address}
                  onClick={() => connectWallet(wallet)}
                  className="w-full text-left bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-brand-blue transition-colors"
                >
                  <div className="font-medium text-white">{wallet.name}</div>
                  <div className="text-xs text-slate-400 mt-1">{wallet.address}</div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="w-full py-2 bg-slate-800 rounded-xl text-sm text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}

