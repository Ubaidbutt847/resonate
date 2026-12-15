import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  FlaskConical,
  Dna,
  Code2,
  ChevronDown,
  UserPlus,
  RotateCcw,
  WifiOff,
  ArrowUpRight,
} from 'lucide-react';

export default function Header({
  users = [],
  activeUser,
  onSelectUser,
  offlineMode = false,
  onResetDemo,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems = [
    { label: 'Feed', to: '/', icon: Activity },
    { label: 'Judge Lab', to: '/lab', icon: FlaskConical },
    { label: 'Interest DNA', to: '/#interest-dna', icon: Dna, isAnchor: true },
    { label: 'API Docs', to: '/api', icon: Code2 },
  ];

  const handleNavClick = (item, e) => {
    if (item.isAnchor) {
      e.preventDefault();
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById('interest-dna')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      } else {
        document.getElementById('interest-dna')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-500/20 bg-[#070B13]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Left: Brand Logo + Neon Frequency Wave */}
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="group flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg px-1"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/25 via-cyan-500/20 to-purple-500/25 border border-cyan-400/35 shadow-[0_0_20px_-4px_rgba(6,182,212,0.55)]">
              <svg
                viewBox="0 0 32 20"
                className="h-5 w-6 overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="logoWaveGrad" x1="0" y1="0" x2="32" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="50%" stopColor="#06B6D4" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
                <path
                  d="M1 10 C5 2, 8 2, 11 10 C14 18, 17 18, 20 10 C23 2, 27 2, 31 10"
                  stroke="url(#logoWaveGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="font-[var(--font-display)] text-xl font-bold tracking-tight text-white">
              Resonate
              <span className="ml-1 text-cyan-400 font-normal">~</span>
            </span>
          </Link>

          {/* Navigation Buttons */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : !item.isAnchor && location.pathname === item.to;

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={(e) => handleNavClick(item, e)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-indigo-500/20 text-cyan-300 border border-indigo-400/35 shadow-[0_0_14px_-4px_rgba(99,102,241,0.5)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4 text-cyan-400/80" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Judges Alert Banner */}
        <Link
          to="/lab"
          className="hidden xl:flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-200 transition-all hover:border-emerald-400/60 hover:bg-emerald-500/15 whitespace-nowrap shrink-0"
        >
          <span className="font-mono font-semibold tracking-wide text-emerald-400">JUDGES:</span>
          <span className="text-slate-200">Open Judge Lab to run real-time stress tests</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
        </Link>

        {/* Right: Offline Badge (when active) + Profile Dropdown */}
        <div className="flex items-center gap-2.5 shrink-0">
          {offlineMode && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200 whitespace-nowrap">
              <WifiOff className="h-3.5 w-3.5 text-amber-400" />
              Cached Mode
            </span>
          )}

          {onResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset demo state"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0F1626] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
              <span>Reset</span>
            </button>
          )}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-xl border border-indigo-500/25 bg-[#0F1626] py-1.5 pl-2 pr-3 text-left transition-colors hover:border-cyan-400/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${
                  activeUser?.avatarGradient || 'from-indigo-500 to-cyan-500'
                } text-[11px] font-bold text-white shadow-inner`}
              >
                {activeUser?.initials || 'AS'}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-white whitespace-nowrap">
                  {activeUser?.name || 'Aarav Sharma'}
                </div>
                <div className="text-[10px] text-cyan-300/80 whitespace-nowrap">
                  {activeUser?.tagline || 'Cricket & Tech'}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-xl border border-indigo-500/25 bg-[#0D1424] p-2 shadow-2xl shadow-black/80 backdrop-blur-xl"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Switch Active Persona
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {users.map((user) => {
                    const selected = user.id === activeUser?.id;
                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          onSelectUser?.(user.id);
                          setDropdownOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-indigo-500/20 text-white border border-indigo-400/35'
                            : 'text-slate-300 hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${user.avatarGradient} text-[11px] font-bold text-white`}
                        >
                          {user.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold">{user.name}</div>
                          <div className="truncate text-[11px] text-slate-400">{user.tagline}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 border-t border-slate-800 pt-2">
                  <Link
                    to="/join"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Create New Persona (+ Join)</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact mobile nav strip */}
      <div className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-slate-800/80 px-4 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = !item.isAnchor && location.pathname === item.to;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={(e) => handleNavClick(item, e)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                isActive ? 'bg-indigo-500/20 text-cyan-300' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
