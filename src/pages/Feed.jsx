import { RefreshCw, RotateCcw, Sparkles, WifiOff } from 'lucide-react';
import PersonaCard from '../components/PersonaCard';
import InterestDNA from '../components/InterestDNA';
import PostCard from '../components/PostCard';
import AlgorithmicArena from '../components/AlgorithmicArena';
import MiniJudgeLab from '../components/MiniJudgeLab';

export default function Feed({ feedState, onResetDemo }) {
  const {
    users,
    activeUser,
    selectUser,
    interests,
    feed,
    popularFeed,
    loading,
    offlineMode,
    usingCache,
    lastFeedback,
    refresh,
    handleAction,
    toggleOfflineMode,
  } = feedState;

  return (
    <main className="mx-auto max-w-[1520px] px-4 py-5 sm:px-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[315px_minmax(0,1fr)_345px] lg:items-start">
        {/* Left Column: Persona & Interest DNA */}
        <aside className="space-y-5">
          <PersonaCard
            users={users}
            activeUser={activeUser}
            onSelectUser={selectUser}
            lastFeedback={lastFeedback}
          />
          <InterestDNA interests={interests} activeUser={activeUser} />
        </aside>

        {/* Middle Column: Resonate Personalized Feed */}
        <section className="space-y-4 min-w-0">
          <div className="resonate-card rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  <h1 className="font-[var(--font-display)] text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    RESONATE PERSONALIZED FEED
                  </h1>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Floating posts ranked by user affinity with real-time scoring breakdowns
                </p>
              </div>

              <div className="flex items-center gap-2">
                {usingCache && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200">
                    <WifiOff className="h-3 w-3" />
                    Offline Snapshot
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => refresh()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-[#090F1E] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Re-rank</span>
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="resonate-card h-64 animate-pulse rounded-2xl p-5"
                />
              ))}
            </div>
          ) : feed.length === 0 ? (
            <div className="resonate-card rounded-2xl p-8 text-center">
              <p className="text-sm font-medium text-slate-300">
                All visible posts were hidden for {activeUser?.name}.
              </p>
              <button
                type="button"
                onClick={onResetDemo}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Feed Posts</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {feed.map((post, idx) => (
                <PostCard
                  key={post.id}
                  post={post}
                  rank={idx + 1}
                  onAction={handleAction}
                />
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Algorithmic Arena & Judge Lab */}
        <aside className="space-y-5">
          <AlgorithmicArena resonateFeed={feed} popularFeed={popularFeed} />
          <MiniJudgeLab
            activeUser={activeUser}
            onSelectUser={selectUser}
            offlineMode={offlineMode}
            onToggleOffline={toggleOfflineMode}
            onRefresh={refresh}
            feed={feed}
            popularFeed={popularFeed}
          />
        </aside>
      </div>
    </main>
  );
}
