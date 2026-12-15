import { useState } from 'react';
import { GitCompareArrows } from 'lucide-react';

export default function AlgorithmicArena({ resonateFeed = [], popularFeed = [] }) {
  const [hoveredPostId, setHoveredPostId] = useState(null);

  const leftItems = resonateFeed.slice(0, 5);
  const rightItems = popularFeed.slice(0, 5);

  const rowHeight = 46;
  const svgHeight = 5 * rowHeight;

  const connections = leftItems
    .map((item, leftIdx) => {
      const rightIdx = rightItems.findIndex((p) => p.id === item.id);
      if (rightIdx === -1) return null;
      const y1 = leftIdx * rowHeight + rowHeight / 2;
      const y2 = rightIdx * rowHeight + rowHeight / 2;
      const rankShift = rightIdx - leftIdx;
      return {
        id: item.id,
        y1,
        y2,
        rankShift,
        topic: item.topic,
      };
    })
    .filter(Boolean);

  return (
    <section className="resonate-card rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="h-4 w-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            ALGORITHMIC ARENA (RESONATE vs POPULAR)
          </h2>
        </div>
      </div>

      <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold">
        <span className="text-cyan-300">Resonate Top 5</span>
        <span className="text-purple-300">Popular Baseline</span>
      </div>

      <div className="relative grid grid-cols-[1fr_54px_1fr] items-start">
        {/* Left Column: Resonate Personalized Nodes */}
        <div className="space-y-1.5">
          {leftItems.map((post, idx) => {
            const isHighlighted = hoveredPostId === post.id;
            const popRankIdx = popularFeed.findIndex((p) => p.id === post.id);
            const delta = popRankIdx !== -1 ? popRankIdx - idx : null;

            return (
              <button
                key={post.id}
                type="button"
                onMouseEnter={() => setHoveredPostId(post.id)}
                onMouseLeave={() => setHoveredPostId(null)}
                onClick={() => setHoveredPostId(isHighlighted ? null : post.id)}
                className={`flex h-10 w-full items-center justify-between gap-1.5 rounded-lg border px-2 text-left transition-all cursor-pointer ${
                  isHighlighted
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-white'
                    : 'border-indigo-500/25 bg-[#090E1B] text-slate-200 hover:border-cyan-400/40'
                }`}
              >
                <div className="min-w-0 flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-cyan-400 tabular-nums">
                    #{idx + 1}
                  </span>
                  <span className="truncate text-[11px] font-medium">{post.topic}</span>
                </div>
                {delta !== null && delta > 0 && (
                  <span className="rounded bg-emerald-500/20 px-1 py-0.5 font-mono text-[9px] font-bold text-emerald-300 tabular-nums shrink-0">
                    +{delta}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Center SVG Glowing Connection Lines */}
        <svg
          viewBox={`0 0 54 ${svgHeight}`}
          className="h-[230px] w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arenaLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          </defs>
          {connections.map((conn) => {
            const active = hoveredPostId === conn.id;
            return (
              <g key={conn.id}>
                <path
                  d={`M 2 ${conn.y1} C 24 ${conn.y1}, 30 ${conn.y2}, 52 ${conn.y2}`}
                  fill="none"
                  stroke="url(#arenaLineGrad)"
                  strokeWidth={active ? '2.5' : '1.5'}
                  strokeOpacity={active ? '1' : '0.55'}
                  className="animate-dash-flow"
                />
                <circle cx="2" cy={conn.y1} r={active ? '3.5' : '2.5'} fill="#06B6D4" />
                <circle cx="52" cy={conn.y2} r={active ? '3.5' : '2.5'} fill="#A855F7" />
              </g>
            );
          })}
        </svg>

        {/* Right Column: Generic Popular Baseline Nodes */}
        <div className="space-y-1.5">
          {rightItems.map((post, idx) => {
            const isHighlighted = hoveredPostId === post.id;
            return (
              <button
                key={post.id}
                type="button"
                onMouseEnter={() => setHoveredPostId(post.id)}
                onMouseLeave={() => setHoveredPostId(null)}
                onClick={() => setHoveredPostId(isHighlighted ? null : post.id)}
                className={`flex h-10 w-full items-center justify-between gap-1.5 rounded-lg border px-2 text-left transition-all cursor-pointer ${
                  isHighlighted
                    ? 'border-purple-400/70 bg-purple-500/20 text-white'
                    : post.isSpam
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-slate-800 bg-[#090E1B] text-slate-300 hover:border-purple-400/40'
                }`}
              >
                <div className="min-w-0 flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-purple-400 tabular-nums">
                    #{idx + 1}
                  </span>
                  <span className="truncate text-[11px] font-medium">
                    {post.isSpam ? 'Spam Burst' : post.topic}
                  </span>
                </div>
                <span className="font-mono text-[9px] text-slate-400 tabular-nums shrink-0">
                  {(post.popularScore / 1000).toFixed(1)}k
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Insight Footer */}
      <div className="mt-3 rounded-lg border border-slate-800/90 bg-[#080C17] px-3 py-2 text-[11px] text-slate-300">
        {hoveredPostId ? (
          (() => {
            const p = [...leftItems, ...rightItems].find((x) => x.id === hoveredPostId);
            return p ? (
              <span className="line-clamp-2">
                <strong className="text-cyan-300">{p.topic}:</strong> {p.title}
              </span>
            ) : null;
          })()
        ) : (
          <span>
            {connections.length} of top 5 overlap — Resonate promotes{' '}
            <strong className="text-emerald-300">
              {5 - connections.length} personalized matches
            </strong>{' '}
            over generic viral noise.
          </span>
        )}
      </div>
    </section>
  );
}
