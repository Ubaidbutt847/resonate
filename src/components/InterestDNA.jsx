import { useMemo } from 'react';
import { Dna, TrendingUp } from 'lucide-react';

const TOPIC_COLORS = {
  Cricket: { bar: 'from-cyan-400 to-emerald-400', text: 'text-cyan-300' },
  Tech: { bar: 'from-indigo-500 to-cyan-400', text: 'text-indigo-300' },
  Music: { bar: 'from-purple-500 to-pink-400', text: 'text-purple-300' },
  Gaming: { bar: 'from-emerald-400 to-cyan-400', text: 'text-emerald-300' },
  Design: { bar: 'from-fuchsia-500 to-indigo-400', text: 'text-fuchsia-300' },
  AI: { bar: 'from-cyan-400 to-indigo-500', text: 'text-cyan-300' },
  Science: { bar: 'from-emerald-400 to-teal-300', text: 'text-emerald-300' },
  Space: { bar: 'from-indigo-400 to-purple-500', text: 'text-indigo-300' },
  Finance: { bar: 'from-amber-400 to-emerald-400', text: 'text-amber-300' },
  Fitness: { bar: 'from-emerald-400 to-lime-400', text: 'text-emerald-300' },
  Cinema: { bar: 'from-purple-400 to-cyan-400', text: 'text-purple-300' },
  Photography: { bar: 'from-sky-400 to-indigo-400', text: 'text-sky-300' },
};

export default function InterestDNA({ interests = [], activeUser }) {
  const topWeights = useMemo(() => interests.slice(0, 6), [interests]);

  // Compute harmonic amplitude from top 3 weights for the pulsating DNA wave
  const primaryAmp = topWeights[0]?.weight ? Math.round(topWeights[0].weight * 26) : 22;
  const secondaryAmp = topWeights[1]?.weight ? Math.round(topWeights[1].weight * 20) : 16;

  return (
    <section id="interest-dna" className="resonate-card-glow rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dna className="h-4 w-4 text-purple-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            INTEREST DNA (LIVE)
          </h2>
        </div>
        <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
          {activeUser?.initials || 'AS'} VECTOR
        </span>
      </div>

      {/* Pulsating 3D Chromatic Fluid Wave / Audio-Frequency Waveform */}
      <div className="relative mb-4 overflow-hidden rounded-xl border border-indigo-500/25 bg-[#060A12] p-3">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 30% 50%, rgba(99,102,241,0.32), transparent 55%), radial-gradient(circle at 75% 50%, rgba(6,182,212,0.28), transparent 55%)',
          }}
        />
        <svg
          viewBox="0 0 320 96"
          className="relative h-24 w-full overflow-visible"
          aria-label="Live Interest DNA Frequency Spectrum"
        >
          <defs>
            <linearGradient id="dnaIndigoCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="dnaPurpleCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="55%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            <linearGradient id="dnaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
            </linearGradient>
            <filter id="dnaGlow">
              <feGaussianBlur stdDeviation="2.2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle horizontal baseline grid */}
          <line x1="0" y1="48" x2="320" y2="48" stroke="rgba(148,163,184,0.14)" strokeDasharray="3 4" />
          <line x1="0" y1="24" x2="320" y2="24" stroke="rgba(148,163,184,0.07)" />
          <line x1="0" y1="72" x2="320" y2="72" stroke="rgba(148,163,184,0.07)" />

          {/* Chromatic fluid fill wave */}
          <g className="animate-wave-pulse">
            <path
              d={`M 0 48 C 40 ${48 - primaryAmp}, 75 ${48 + primaryAmp}, 120 48 C 165 ${48 - secondaryAmp}, 205 ${48 + primaryAmp}, 250 48 C 280 ${48 - secondaryAmp}, 300 ${48 + 10}, 320 48 L 320 96 L 0 96 Z`}
              fill="url(#dnaFill)"
            />
            <path
              d={`M 0 48 C 40 ${48 - primaryAmp}, 75 ${48 + primaryAmp}, 120 48 C 165 ${48 - secondaryAmp}, 205 ${48 + primaryAmp}, 250 48 C 280 ${48 - secondaryAmp}, 300 ${48 + 10}, 320 48`}
              fill="none"
              stroke="url(#dnaIndigoCyan)"
              strokeWidth="2.6"
              strokeLinecap="round"
              filter="url(#dnaGlow)"
            />
          </g>

          {/* Secondary harmonic counter-wave */}
          <g className="animate-wave-shift">
            <path
              d={`M -10 48 C 35 ${48 + secondaryAmp}, 80 ${48 - secondaryAmp}, 130 48 C 175 ${48 + primaryAmp * 0.8}, 220 ${48 - secondaryAmp}, 270 48 C 300 ${48 + 12}, 320 ${48 - 10}, 345 48`}
              fill="none"
              stroke="url(#dnaPurpleCyan)"
              strokeWidth="1.8"
              strokeOpacity="0.85"
              strokeLinecap="round"
            />
          </g>

          {/* Frequency spectrum vertical equalizer ticks */}
          {Array.from({ length: 24 }).map((_, idx) => {
            const x = 10 + idx * 13;
            const weight = topWeights[idx % Math.max(1, topWeights.length)]?.weight || 0.4;
            const barH = 8 + Math.round(Math.sin(idx * 0.75) * 10 + weight * 22);
            const y = 48 - barH / 2;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width="2.2"
                height={Math.max(4, barH)}
                rx="1.1"
                fill={idx % 3 === 0 ? '#10B981' : idx % 2 === 0 ? '#06B6D4' : '#6366F1'}
                fillOpacity="0.45"
              />
            );
          })}
        </svg>

        <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>HARMONIC AFFINITY SPECTRUM</span>
          <span className="text-cyan-300 tabular-nums">
            {topWeights[0]?.topic || 'Cricket'} Peak {Math.round((topWeights[0]?.weight || 0.9) * 100)}%
          </span>
        </div>
      </div>

      {/* Real-time Interest Bars */}
      <div className="space-y-3">
        {topWeights.map((item) => {
          const theme = TOPIC_COLORS[item.topic] || {
            bar: 'from-indigo-500 to-cyan-400',
            text: 'text-cyan-300',
          };
          const pct = Math.round(item.weight * 100);
          const isNegativeAction =
            item.lastAction?.type === 'skip' || item.lastAction?.type === 'hide';

          return (
            <div key={item.topic} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-slate-100 truncate">{item.topic}</span>
                  {item.trendingBoost > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-purple-500/20 border border-purple-400/35 px-1.5 py-0.5 text-[10px] font-medium text-purple-200 whitespace-nowrap">
                      <TrendingUp className="h-2.5 w-2.5" />
                      Spike
                    </span>
                  )}
                  {item.lastAction && (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap ${
                        isNegativeAction
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {item.lastAction.label}
                    </span>
                  )}
                </div>
                <span className={`font-mono text-xs font-semibold tabular-nums ${theme.text}`}>
                  {item.weight.toFixed(2)}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/90 border border-slate-800">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${theme.bar} transition-all duration-300 ease-out`}
                  style={{ width: `${Math.max(5, Math.min(100, pct))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
