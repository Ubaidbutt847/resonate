import { ThumbsUp, FastForward, EyeOff, Share2, BadgeCheck, Clock } from 'lucide-react';
import ReasonChips from './ReasonChips';

export default function PostCard({ post, rank, onAction }) {
  const { reasons } = post;

  const breakdownItems = [
    { label: 'Interest', value: reasons.interest, max: 0.55, color: 'bg-cyan-400' },
    { label: 'Fresh', value: reasons.fresh, max: 0.25, color: 'bg-emerald-400' },
    { label: 'Trend', value: reasons.trend, max: 0.25, color: 'bg-purple-400' },
    { label: 'Quality', value: reasons.quality, max: 0.12, color: 'bg-indigo-400' },
    { label: 'Creator', value: reasons.creator, max: 0.12, color: 'bg-sky-400' },
    {
      label: 'Seen',
      value: reasons.seen,
      max: 0.50,
      color: reasons.seen < 0 ? 'bg-rose-400' : 'bg-slate-600',
    },
  ];

  const creatorInitials = post.creator
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <article className="resonate-card rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:border-cyan-400/35">
      {/* Top Reason Chips (No raw scores outside Scoring Breakdown) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <ReasonChips reasons={reasons} topic={post.topic} />
        </div>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">#{rank}</span>
      </div>

      {/* Title & Excerpt */}
      <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold leading-snug text-white">
        {post.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300/90">{post.body}</p>

      {/* Creator Profile Row */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/40 to-cyan-500/40 border border-indigo-400/30 text-[10px] font-bold text-cyan-100">
            {creatorInitials}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-200">{post.creator}</span>
            {post.creatorVerified && <BadgeCheck className="h-3.5 w-3.5 text-cyan-400" />}
            <span className="text-slate-500">{post.creatorHandle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="text-indigo-300 font-medium">{post.topic}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3 w-3 text-slate-500" />
            {post.ageMinutes}m ago
          </span>
        </div>
      </div>

      {/* Embedded Scoring Breakdown Mini-Panel */}
      <div className="mt-4 rounded-xl border border-indigo-500/20 bg-[#080D18]/90 p-3">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Scoring Breakdown
          </span>
          <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums">
            <span className="text-slate-400">Total Score</span>
            <span className="rounded-md bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 font-bold text-emerald-300">
              {reasons.total.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
          {breakdownItems.map((item) => {
            const absRatio = Math.min(100, Math.round((Math.abs(item.value) / item.max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">{item.label}</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      item.value < 0 ? 'text-rose-300' : 'text-slate-200'
                    }`}
                  >
                    {item.value >= 0 ? item.value.toFixed(2) : item.value.toFixed(2)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-300`}
                    style={{ width: `${item.value === 0 ? 0 : Math.max(8, absRatio)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAction?.(post.id, 'like')}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            post.userAction === 'like'
              ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-200 shadow-[0_0_12px_-3px_rgba(16,185,129,0.5)]'
              : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/20'
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          <span>Like</span>
          <span className="font-mono tabular-nums opacity-90">+1.0</span>
        </button>

        <button
          type="button"
          onClick={() => onAction?.(post.id, 'skip')}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            post.userAction === 'skip'
              ? 'border-amber-400/60 bg-amber-500/25 text-amber-200'
              : 'border-slate-700/80 bg-[#0B1222] text-slate-300 hover:border-amber-400/40 hover:text-amber-200'
          }`}
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>Skip</span>
          <span className="font-mono tabular-nums opacity-80">-0.4</span>
        </button>

        <button
          type="button"
          onClick={() => onAction?.(post.id, 'hide')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition-all hover:border-rose-400/50 hover:bg-rose-500/20 whitespace-nowrap cursor-pointer"
        >
          <EyeOff className="h-3.5 w-3.5" />
          <span>Hide</span>
          <span className="font-mono tabular-nums opacity-85">-1.0</span>
        </button>

        <button
          type="button"
          onClick={() => onAction?.(post.id, 'share')}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ml-auto ${
            post.userAction === 'share'
              ? 'border-cyan-400/60 bg-cyan-500/25 text-cyan-200 shadow-[0_0_12px_-3px_rgba(6,182,212,0.5)]'
              : 'border-indigo-500/30 bg-indigo-500/15 text-indigo-200 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200'
          }`}
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>Share</span>
          <span className="font-mono tabular-nums opacity-90">+1.5</span>
        </button>
      </div>
    </article>
  );
}
