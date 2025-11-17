import { NavLink } from 'react-router-dom';
import WalletConnect from './WalletConnect';

const navLinks = [
  { path: '/', label: 'Events' },
  { path: '/profile', label: 'Profile' },
  { path: '/admin', label: 'Admin' },
];

export default function Header() {
  return (
    <header className="bg-slate-800 border-b border-slate-700/80 shadow-lg shadow-black/10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-green to-brand-blue rounded-full flex items-center justify-center font-bold text-slate-900">
            IF
          </div>
          <h1 className="text-lg font-semibold text-white">InsightFlow</h1>

          <nav className="hidden md:flex ml-6 gap-4 text-sm">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-2 py-1 rounded transition-colors ${
                    isActive ? 'text-white bg-slate-700/70' : 'text-slate-300 hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <WalletConnect />
        </div>
      </div>
    </header>
  );
}

