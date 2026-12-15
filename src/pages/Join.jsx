import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles, ArrowRight, Dna } from 'lucide-react';
import { ALL_TOPICS, createUser } from '../services/api';

const TOPIC_DESCRIPTIONS = {
  Cricket: 'Ball-tracking seam telemetry & auction moneyball',
  Tech: 'WebGPU, CRDT sync engines & distributed systems',
  Music: 'Modular FM synthesis & spatial DSP design',
  Gaming: '120Hz rollback netcode & frame pacing',
  Design: 'Optical dark-mode contrast & spatial UI systems',
  AI: 'Speculative decoding & local inference architectures',
  Science: 'Quantum magnetometry & neuro-imaging frontiers',
  Space: 'Orbital cryo-transfer & propulsion telemetry',
  Finance: 'Order-book microstructure & quant liquidity',
  Fitness: 'Lactate threshold splits & recovery telemetry',
  Cinema: 'Anamorphic lighting & 65mm nocturnal cinematography',
  Photography: 'Medium-format dynamic range & blue-hour color',
};

export default function Join({ feedState }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [selectedTopics, setSelectedTopics] = useState(['Cricket', 'Tech', 'AI']);
  const [submitting, setSubmitting] = useState(false);

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topic)) {
        return prev.filter((t) => t !== topic);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), topic];
      }
      return [...prev, topic];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedTopics.length !== 3) return;
    setSubmitting(true);
    try {
      const user = await createUser(name || 'New Explorer', selectedTopics);
      feedState.selectUser(user.id);
      await feedState.refresh(user.id);
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="resonate-card-glow rounded-2xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
              <Dna className="h-3.5 w-3.5" />
              <span>Cold-Start Onboarding</span>
            </div>
            <h1 className="mt-3 font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-white">
              Calibrate Your Interest DNA
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Choose exactly 3 of 12 topics to synthesize an instant affinity vector and launch a personalized feed.
            </p>
          </div>
          <div className="rounded-xl border border-indigo-500/30 bg-[#080D18] px-4 py-2.5 text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Selected</div>
            <div className="font-mono text-xl font-bold text-cyan-300 tabular-nums">
              {selectedTopics.length} / 3
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="persona-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Persona Name
            </label>
            <input
              id="persona-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Kapoor"
              className="mt-2 w-full rounded-xl border border-indigo-500/30 bg-[#080D18] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pick 3 Topics (12 Available)
              </span>
              <span className="text-xs text-slate-400">
                Initialized at 0.92, 0.86, 0.80 vector weights
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_TOPICS.map((topic) => {
                const active = selectedTopics.includes(topic);
                const rankIdx = selectedTopics.indexOf(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-cyan-400/70 bg-gradient-to-br from-indigo-500/20 via-cyan-500/15 to-emerald-500/10 shadow-[0_0_18px_-6px_rgba(6,182,212,0.55)]'
                        : 'border-slate-800 bg-[#090E1B] hover:border-indigo-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{topic}</span>
                      {active ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400 text-[#070B13]">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        </span>
                      ) : (
                        <span className="h-5 w-5 rounded-md border border-slate-700 bg-[#070B13]" />
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                      {TOPIC_DESCRIPTIONS[topic]}
                    </p>
                    {active && (
                      <div className="mt-2 font-mono text-[10px] font-semibold text-emerald-300 tabular-nums">
                        Seed Weight: {(0.92 - rankIdx * 0.06).toFixed(2)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/90 pt-5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>
                Vector Preview:{' '}
                <strong className="text-cyan-300">{selectedTopics.join(' · ') || 'None'}</strong>
              </span>
            </div>

            <button
              type="submit"
              disabled={selectedTopics.length !== 3 || submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_-4px_rgba(6,182,212,0.65)] transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer"
            >
              <span>{submitting ? 'Synthesizing...' : 'Launch Personalized Feed'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
