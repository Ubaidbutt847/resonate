import { Link } from 'react-router-dom';
import { ChevronDown, Plus, Sparkles, UserCheck } from 'lucide-react';

const CORE_DROPDOWN_IDS = ['aarav', 'zoya', 'kabir', 'meera', 'rohan'];
const QUICK_PILL_IDS = ['sarah', 'devon', 'elena'];

export default function PersonaCard({
  users = [],
  activeUser,
  onSelectUser,
  lastFeedback,
}) {
  const dropdownUsers = users.filter(
    (u) => CORE_DROPDOWN_IDS.includes(u.id) || !QUICK_PILL_IDS.includes(u.id)
  );
  const quickUsers = users.filter((u) => QUICK_PILL_IDS.includes(u.id));

  const topTopics = activeUser?.interests
    ? Object.entries(activeUser.interests)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([topic]) => topic)
    : ['Cricket', 'Tech'];

  return (
    <section className="resonate-card rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Active Persona
          </h2>
        </div>
        <span className="text-[11px] font-mono text-cyan-300/90 tabular-nums">
          {activeUser?.handle || '@aarav_cric'}
        </span>
      </div>

      {/* Persona Selector Dropdown */}
      <div className="relative mb-3.5">
        <select
          aria-label="Select Active Persona"
          value={activeUser?.id || 'aarav'}
          onChange={(e) => onSelectUser?.(e.target.value)}
          className="w-full appearance-none rounded-xl border border-indigo-500/30 bg-[#090E1B] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-white transition-colors hover:border-cyan-400/50 focus:border-cyan-400 focus:outline-none cursor-pointer"
        >
          {dropdownUsers.map((user) => (
            <option key={user.id} value={user.id} className="bg-[#0B1120] text-slate-100">
              {user.name} — {user.tagline}
            </option>
          ))}
          {quickUsers.map((user) => (
            <option key={user.id} value={user.id} className="bg-[#0B1120] text-slate-100">
              {user.name} — {user.tagline}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
      </div>

      {/* Active Profile Identity Row */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-800/90 bg-[#090F1D]/80 p-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
            activeUser?.avatarGradient || 'from-indigo-500 via-cyan-500 to-emerald-400'
          } text-sm font-bold text-white shadow-[0_0_20px_-4px_rgba(99,102,241,0.55)]`}
        >
          {activeUser?.initials || 'AS'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-bold text-white">
              {activeUser?.name || 'Aarav Sharma'}
            </span>
          </div>
          <p className="truncate text-xs text-slate-400">
            {activeUser?.role || 'ML Telemetry & T20 Analyst'}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-indigo-500/20 border border-indigo-400/30 px-2 py-0.5 text-[11px] font-medium text-indigo-200 whitespace-nowrap">
              {activeUser?.tagline || 'Cricket & Tech'}
            </span>
            {topTopics.slice(0, 2).map((topic) => (
              <span
                key={topic}
                className="rounded-md bg-cyan-500/10 border border-cyan-500/25 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300 whitespace-nowrap"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Quick-Switch Mini Pills + New Persona Button */}
      <div className="mt-3.5">
        <div className="mb-1.5 text-[11px] font-medium text-slate-400">Quick Switch</div>
        <div className="flex flex-wrap items-center gap-1.5">
          {quickUsers.map((user) => {
            const isSelected = user.id === activeUser?.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onSelectUser?.(user.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-[0_0_12px_-3px_rgba(6,182,212,0.5)]'
                    : 'bg-[#090F1D] text-slate-300 border border-slate-800 hover:border-indigo-400/40 hover:text-white'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full bg-gradient-to-r ${user.avatarGradient}`}
                  aria-hidden="true"
                />
                <span>{user.name}</span>
              </button>
            );
          })}

          <Link
            to="/join"
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </Link>
        </div>
      </div>

      {/* Live Action Feedback Toast inside Persona Card */}
      {lastFeedback && (
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
            lastFeedback.type === 'skip' || lastFeedback.type === 'hide'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              : lastFeedback.type === 'offline'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{lastFeedback.message}</span>
        </div>
      )}
    </section>
  );
}
