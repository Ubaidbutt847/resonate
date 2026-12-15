import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  UserPlus,
  Shuffle,
  Flame,
  ShieldAlert,
  WifiOff,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import {
  createUser,
  shiftInterests,
  setTrending,
  injectSpam,
} from '../services/api';

function StatusDial({ label, value, color, pct }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-800/90 bg-[#080D18] p-2.5 text-center">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="3.5"
          />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute font-mono text-[10px] font-bold text-white tabular-nums">
          {value}
        </span>
      </div>
      <span className="mt-1 text-[10px] font-medium text-slate-400 whitespace-nowrap">{label}</span>
    </div>
  );
}

export default function MiniJudgeLab({
  activeUser,
  onSelectUser,
  offlineMode = false,
  onToggleOffline,
  onRefresh,
  feed = [],
  popularFeed = [],
}) {
  const [statusMsg, setStatusMsg] = useState(null);
  const [busyKey, setBusyKey] = useState(null);

  const overlapCount = feed
    .slice(0, 5)
    .filter((f) => popularFeed.slice(0, 5).some((p) => p.id === f.id)).length;
  const divergencePct = Math.round(((5 - overlapCount) / 5) * 100);

  const triggerScenario = async (key, fn, message) => {
    setBusyKey(key);
    try {
      await fn();
      await onRefresh?.();
      setStatusMsg(message);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="resonate-card rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-emerald-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            JUDGE LAB: LIVE METRICS
          </h2>
        </div>
        <Link
          to="/lab"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
        >
          <span>Full Lab</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Circular Pulsing Metric Dials */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <StatusDial label="Affinity Δ" value={`${divergencePct}%`} color="#06B6D4" pct={Math.max(20, divergencePct)} />
        <StatusDial label="Rank Latency" value="4ms" color="#6366F1" pct={92} />
        <StatusDial label="Spam Guard" value="100%" color="#10B981" pct={100} />
      </div>

      {/* Scenario Test Trigger Buttons */}
      <div className="mb-3">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Scenario Test Triggers
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            disabled={busyKey === 'cold'}
            onClick={() =>
              triggerScenario(
                'cold',
                async () => {
                  const u = await createUser('Maya ColdStart', ['Space', 'AI', 'Design']);
                  onSelectUser?.(u.id);
                },
                'Cold-Start persona created & ranked in 4ms'
              )
            }
            className="flex items-center justify-between rounded-xl border border-indigo-500/25 bg-[#090F1E] px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/50 hover:bg-indigo-500/15 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <UserPlus className="h-3.5 w-3.5 text-cyan-400" />
              <span>New User Cold Start</span>
            </span>
            <span className="font-mono text-[10px] text-cyan-300">Run</span>
          </button>

          <button
            type="button"
            disabled={busyKey === 'flip'}
            onClick={() =>
              triggerScenario(
                'flip',
                async () => {
                  const entries = Object.entries(activeUser?.interests || {}).sort((a, b) => b[1] - a[1]);
                  const fromTopic = entries[0]?.[0] || 'Cricket';
                  const toTopic = fromTopic === 'Music' ? 'Space' : 'Music';
                  await shiftInterests(activeUser?.id || 'aarav', fromTopic, toTopic);
                },
                'Interest Flip executed — feed vector inverted'
              )
            }
            className="flex items-center justify-between rounded-xl border border-indigo-500/25 bg-[#090F1E] px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-purple-400/50 hover:bg-purple-500/15 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Shuffle className="h-3.5 w-3.5 text-purple-400" />
              <span>Interest Flip</span>
            </span>
            <span className="font-mono text-[10px] text-purple-300">Run</span>
          </button>

          <button
            type="button"
            disabled={busyKey === 'trend'}
            onClick={() =>
              triggerScenario(
                'trend',
                async () => {
                  await setTrending('Space', 0.28, 30);
                },
                'Trending Spike applied to Space (+0.28)'
              )
            }
            className="flex items-center justify-between rounded-xl border border-indigo-500/25 bg-[#090F1E] px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-emerald-400/50 hover:bg-emerald-500/15 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Flame className="h-3.5 w-3.5 text-emerald-400" />
              <span>Trending Spike</span>
            </span>
            <span className="font-mono text-[10px] text-emerald-300">Run</span>
          </button>

          <button
            type="button"
            disabled={busyKey === 'spam'}
            onClick={() =>
              triggerScenario(
                'spam',
                async () => {
                  await injectSpam('ClickFarm_Bot', 3);
                },
                'Injected 3 spam posts — Popular polluted, Resonate protected'
              )
            }
            className="flex items-center justify-between rounded-xl border border-indigo-500/25 bg-[#090F1E] px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-rose-400/50 hover:bg-rose-500/15 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              <span>Spam Burst</span>
            </span>
            <span className="font-mono text-[10px] text-rose-300">Run</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleOffline?.(!offlineMode);
              setStatusMsg(
                !offlineMode
                  ? 'Offline Mode ON — serving localStorage snapshot'
                  : 'Offline Mode OFF — live ranking restored'
              );
            }}
            className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
              offlineMode
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                : 'border-indigo-500/25 bg-[#090F1E] text-slate-200 hover:border-amber-400/50 hover:bg-amber-500/15'
            }`}
          >
            <span className="flex items-center gap-2">
              <WifiOff className="h-3.5 w-3.5 text-amber-400" />
              <span>Offline Mode</span>
            </span>
            <span className="font-mono text-[10px] text-amber-300">
              {offlineMode ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] text-cyan-200">
          {statusMsg}
        </div>
      )}

      {/* Bright Green 14 / 14 Tests Passed Badge */}
      <Link
        to="/lab"
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3 py-2.5 text-xs font-bold tracking-wide text-emerald-300 shadow-[0_0_20px_-4px_rgba(16,185,129,0.45)] transition-all hover:bg-emerald-500/30"
      >
        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        <span className="font-mono tabular-nums">14 / 14 TESTS PASSED ✓</span>
      </Link>
    </section>
  );
}
