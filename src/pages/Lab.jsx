import { useEffect, useState } from 'react';
import { ALL_TOPICS, createUser, getFeed, getPopularFeed, injectSpam, ping, resetDemo, setTrending, shiftInterests } from '../services/api';

const uuidFallback = '00000000-0000-0000-0000-000000000000';
const score = (post) => post?.reasons?.total ?? post?.score ?? 0;

export default function Lab({ feedState }) {
  const { activeUser, users = [], feed = [], popularFeed = [], refresh, toggleOfflineMode, offlineMode } = feedState;
  const [before, setBefore] = useState([]);
  const [after, setAfter] = useState([]);
  const [popular, setPopular] = useState([]);
  const [message, setMessage] = useState('Choose a scenario to compare the active user’s Top 10 before and after.');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [fromTopic, setFromTopic] = useState('Cricket');
  const [toTopic, setToTopic] = useState('Space');

  useEffect(() => {
    if (!activeUser?.id) return;
    Promise.all([getPopularFeed(10), getFeed(activeUser.id, 10)]).then(([popularRows, resonateRows]) => {
      setPopular(popularRows.slice(0, 10));
      setAfter(resonateRows.slice(0, 10));
    }).catch((error) => setMessage(`Could not load comparison: ${error.message}`));
  }, [activeUser?.id]);

  const snapshot = async (userId = activeUser?.id) => (await getFeed(userId, 10)).slice(0, 10);
  const scenario = async (label, action) => {
    setBusy(true);
    try {
      const pre = await snapshot();
      setBefore(pre);
      let actionResult;
      let actionError;
      try { actionResult = await action(); } catch (error) { actionError = error; }
      const targetUserId = typeof actionResult === 'string' ? actionResult : activeUser?.id;
      await refresh?.(targetUserId);
      let post;
      const offlineRequested = label === 'Offline Mode' && localStorage.getItem('forceOffline') === 'true';
      if (offlineRequested) {
        const cache = JSON.parse(localStorage.getItem('resonate_offline_feed_cache_v1') || '{}');
        post = cache[targetUserId]?.feed?.slice(0, 10) || feed.slice(0, 10);
      } else {
        post = await snapshot(targetUserId);
      }
      setAfter(post);
      setPopular((await getPopularFeed(10)).slice(0, 10));
      setMessage(actionError ? `${label} returned: ${actionError.message}. After feed was refreshed.` : `${label} completed. Before and after rankings include score breakdowns.`);
    } catch (error) {
      setAfter([]);
      setMessage(`${label} failed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const runTests = async () => {
    setBusy(true);
    const checks = [];
    const add = (name, passed, detail) => checks.push({ name, passed: Boolean(passed), detail });
    try {
      const ids = users.map((user) => user.id).filter((id) => id && id !== activeUser?.id);
      const otherId = ids[0];
      const [own, other] = await Promise.all([getFeed(activeUser?.id, 10), otherId ? getFeed(otherId, 10) : Promise.resolve([])]);
      add('Persona differentiation', Boolean(otherId && own[0]?.id !== other[0]?.id), `Active top: ${own[0]?.id ?? 'none'}; other top: ${other[0]?.id ?? 'none'}`);

      const cold = await createUser(`Lab Tester ${Date.now()}`, ['AI', 'Space', 'Design']);
      const coldFeed = await getFeed(cold.id, 10);
      add('Cold start', Boolean(cold?.id && coldFeed.length > 0), `${coldFeed.length} ranked posts for the new persona`);

      const zero = await getFeed(activeUser?.id, 0);
      const oversized = await getFeed(activeUser?.id, 9999);
      add('Limit clamping (0)', Array.isArray(zero) && zero.length === 0, `Returned ${zero.length} rows`);
      add('Limit clamping (9999)', Array.isArray(oversized) && oversized.length <= 100, `Returned ${oversized.length} rows (maximum expected: 100)`);

      const topTen = oversized.slice(0, 10);
      const topicCounts = new Map();
      topTen.forEach((post) => topicCounts.set(post.topic, (topicCounts.get(post.topic) || 0) + 1));
      add('Topic diversity cap', Math.max(0, ...topicCounts.values()) <= 4, `Maximum topic count in top 10: ${Math.max(0, ...topicCounts.values())}`);
      const creatorCounts = new Map();
      topTen.forEach((post) => creatorCounts.set(post.creator, (creatorCounts.get(post.creator) || 0) + 1));
      add('Creator spam cap', Math.max(0, ...creatorCounts.values()) <= 2, `Maximum creator count in top 10: ${Math.max(0, ...creatorCounts.values())}`);

      const trendBefore = await getFeed(activeUser?.id, 10);
      const trendResult = await setTrending('Space', 1, 2);
      const trendingFeed = await getFeed(activeUser?.id, 10);
      const priorSpaceTrend = Math.max(0, ...trendBefore.filter((post) => post.topic === 'Space').map((post) => post.reasons?.trend ?? post.reasons?.trending ?? 0));
      const nextSpaceTrend = Math.max(0, ...trendingFeed.filter((post) => post.topic === 'Space').map((post) => post.reasons?.trend ?? post.reasons?.trending ?? 0));
      add('Trending boost', trendResult != null && trendingFeed.some((post) => post.topic === 'Space') && nextSpaceTrend > priorSpaceTrend, `Space trend contribution: ${priorSpaceTrend} → ${nextSpaceTrend}`);

      const pingStart = performance.now();
      const pingResult = await ping();
      const pingMs = Math.round(performance.now() - pingStart);
      add('Ping latency', pingResult != null && pingMs < 5000, `Round trip: ${pingMs} ms`);
    } catch (error) {
      add('Live checks', false, error.message);
    } finally {
      setResults(checks);
      setBusy(false);
    }
  };

  const renderPost = (post, index, oldIndex) => {
    const r = post.reasons || {};
    return <div key={`${post.id}-${index}`} className="rounded-lg border border-slate-700 bg-[#080D18] p-3 text-xs">
      <div className="flex justify-between gap-2"><span className="text-cyan-300">#{index + 1} {post.topic} · {post.title}</span><b>{score(post).toFixed(2)}</b></div>
      <div className="mt-1 text-slate-400">Interest {r.interest ?? '—'} · Fresh {r.fresh ?? '—'} · Trend {r.trend ?? r.trending ?? '—'} · Quality {r.quality ?? '—'} · Creator {r.creator ?? '—'} · Seen {r.seen ?? '—'}{oldIndex != null && <span> · Rank change {oldIndex < 0 ? 'NEW' : `#${oldIndex + 1} → #${index + 1}`}</span>}</div>
    </div>;
  };

  const runScenario = (label, action) => scenario(label, action);

  return <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
    <header className="resonate-card-glow rounded-2xl p-5"><h1 className="text-xl font-bold text-white">Judge Lab</h1><p className="mt-1 text-sm text-slate-300">Live scenarios for {activeUser?.name || activeUser?.id || 'the active user'}.</p><p className="mt-3 text-xs text-cyan-200">{message}</p></header>
    <section className="resonate-card rounded-2xl p-4"><div className="flex flex-wrap gap-2">
      <button disabled={busy} className="rounded-lg bg-cyan-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('New User Cold Start', async () => { const user = await createUser(`Lab Explorer ${Date.now()}`, ['AI', 'Space', 'Tech']); await feedState.selectUser(user.id); return user.id; })}>New User Cold Start</button>
      <select value={fromTopic} onChange={(e) => setFromTopic(e.target.value)} className="rounded bg-slate-900 p-2 text-xs text-white">{ALL_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}</select>
      <select value={toTopic} onChange={(e) => setToTopic(e.target.value)} className="rounded bg-slate-900 p-2 text-xs text-white">{ALL_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}</select>
      <button disabled={busy} className="rounded-lg bg-purple-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Interest Flip', () => shiftInterests(activeUser?.id, fromTopic, toTopic))}>Interest Flip</button>
      <button disabled={busy} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Trending Spike', () => setTrending(toTopic, 1, 30))}>Trending Spike</button>
      <button disabled={busy} className="rounded-lg bg-rose-800 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Spam Burst', () => injectSpam('@SpamBot99', 30))}>Spam Burst</button>
      <button disabled={busy} className="rounded-lg bg-rose-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Bad Request', () => getFeed(uuidFallback, 9999))}>Bad Request</button>
      <button disabled={busy} className="rounded-lg bg-amber-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Offline Mode', () => toggleOfflineMode?.(!offlineMode))}>Offline Mode</button>
      <button disabled={busy} className="rounded-lg bg-slate-700 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={() => runScenario('Reset Demo', () => resetDemo())}>Reset Demo</button>
      <button disabled={busy} className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50" onClick={runTests}>Run All Tests</button>
    </div></section>

    <section className="grid gap-4 lg:grid-cols-2"><div className="resonate-card space-y-2 rounded-2xl p-4"><h2 className="font-bold text-white">Before Top 10</h2>{before.map((post, i) => renderPost(post, i))}</div><div className="resonate-card space-y-2 rounded-2xl p-4"><h2 className="font-bold text-white">After Top 10</h2>{after.map((post, i) => renderPost(post, i, before.findIndex((item) => item.id === post.id)) )}</div></section>
    <section className="resonate-card space-y-2 rounded-2xl p-4"><h2 className="font-bold text-white">Popular vs Resonate</h2><p className="text-xs text-slate-400">Comparing getPopularFeed(10) with getFeed(activeUser, 10).</p><div className="grid gap-4 lg:grid-cols-2"><div><h3 className="mb-2 text-sm text-purple-300">Popular baseline</h3>{popular.map((post, i) => renderPost(post, i))}</div><div><h3 className="mb-2 text-sm text-cyan-300">Resonate personalized</h3>{feed.slice(0, 10).map((post, i) => renderPost(post, i))}</div></div></section>
    <section className="resonate-card rounded-2xl p-4"><h2 className="mb-3 font-bold text-white">Automated checks</h2><div className="grid gap-2 sm:grid-cols-2">{results.map((test) => <div key={test.name} className={`rounded-lg border p-3 ${test.passed ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'}`}><div className="flex justify-between text-xs"><b className="text-white">{test.name}</b><b className={test.passed ? 'text-emerald-300' : 'text-rose-300'}>{test.passed ? 'PASS' : 'FAIL'}</b></div><p className="mt-1 text-[11px] text-slate-400">{test.detail}</p></div>)}</div></section>
  </main>;
}
