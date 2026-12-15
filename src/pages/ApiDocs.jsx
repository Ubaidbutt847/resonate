import { useState } from 'react';
import { Code2, Play, Copy, Check, Terminal } from 'lucide-react';
import * as api from '../services/api';

const RPC_DOCS = [
  {
    name: 'getFeed',
    signature: 'getFeed(userId, limit)',
    description: 'Returns personalized ranked posts with full 6-factor Scoring Breakdown and reason chips.',
    defaultPayload: { userId: 'aarav', limit: 5 },
    curl: `curl -X POST "https://resonate.local/rpc/get_feed" \\\n  -H "Content-Type: application/json" \\\n  -d '{"userId": "aarav", "limit": 5}'`,
    exec: (p) => api.getFeed(p.userId, p.limit),
  },
  {
    name: 'getInterests',
    signature: 'getInterests(userId)',
    description: 'Fetches live Interest DNA vector weights and latest interaction delta badges.',
    defaultPayload: { userId: 'aarav' },
    curl: `curl -X POST "https://resonate.local/rpc/get_interests" \\\n  -H "Content-Type: application/json" \\\n  -d '{"userId": "aarav"}'`,
    exec: (p) => api.getInterests(p.userId),
  },
  {
    name: 'recordEvent',
    signature: 'recordEvent(userId, postId, type)',
    description: 'Logs like (+1.0), skip (-0.4), hide (-1.0), or share (+1.5) and mutates Interest DNA.',
    defaultPayload: { userId: 'aarav', postId: 'post-cric-1', type: 'like' },
    curl: `curl -X POST "https://resonate.local/rpc/record_event" \\\n  -H "Content-Type: application/json" \\\n  -d '{"userId": "aarav", "postId": "post-cric-1", "type": "like"}'`,
    exec: (p) => api.recordEvent(p.userId, p.postId, p.type),
  },
  {
    name: 'getPopularFeed',
    signature: 'getPopularFeed(limit)',
    description: 'Returns global unpersonalized baseline ranked strictly by raw popularity metrics.',
    defaultPayload: { limit: 5 },
    curl: `curl -X POST "https://resonate.local/rpc/get_popular_feed" \\\n  -H "Content-Type: application/json" \\\n  -d '{"limit": 5}'`,
    exec: (p) => api.getPopularFeed(p.limit),
  },
  {
    name: 'createUser',
    signature: 'createUser(name, topics)',
    description: 'Initializes a cold-start persona with weighted vectors across 3 chosen topics.',
    defaultPayload: { name: 'SDK Tester', topics: ['AI', 'Space', 'Design'] },
    curl: `curl -X POST "https://resonate.local/rpc/create_user" \\\n  -H "Content-Type: application/json" \\\n  -d '{"name": "SDK Tester", "topics": ["AI", "Space", "Design"]}'`,
    exec: (p) => api.createUser(p.name, p.topics),
  },
  {
    name: 'setTrending',
    signature: 'setTrending(topic, boost, minutes)',
    description: 'Applies a time-bounded trending multiplier to elevate fresh items in a topic.',
    defaultPayload: { topic: 'Space', boost: 0.25, minutes: 30 },
    curl: `curl -X POST "https://resonate.local/rpc/set_trending" \\\n  -H "Content-Type: application/json" \\\n  -d '{"topic": "Space", "boost": 0.25, "minutes": 30}'`,
    exec: (p) => api.setTrending(p.topic, p.boost, p.minutes),
  },
  {
    name: 'shiftInterests',
    signature: 'shiftInterests(userId, fromTopic, toTopic)',
    description: 'Executes an Interest Flip simulation transferring affinity mass between topics.',
    defaultPayload: { userId: 'aarav', fromTopic: 'Cricket', toTopic: 'Music' },
    curl: `curl -X POST "https://resonate.local/rpc/shift_interests" \\\n  -H "Content-Type: application/json" \\\n  -d '{"userId": "aarav", "fromTopic": "Cricket", "toTopic": "Music"}'`,
    exec: (p) => api.shiftInterests(p.userId, p.fromTopic, p.toTopic),
  },
  {
    name: 'injectSpam',
    signature: 'injectSpam(creator, count)',
    description: 'Injects synthetic low-quality viral spam to verify Resonate quality guardrails.',
    defaultPayload: { creator: 'ClickFarm_Bot', count: 2 },
    curl: `curl -X POST "https://resonate.local/rpc/inject_spam" \\\n  -H "Content-Type: application/json" \\\n  -d '{"creator": "ClickFarm_Bot", "count": 2}'`,
    exec: (p) => api.injectSpam(p.creator, p.count),
  },
  {
    name: 'getUsers',
    signature: 'getUsers()',
    description: 'Lists all available demo and newly onboarded personas.',
    defaultPayload: {},
    curl: `curl -X POST "https://resonate.local/rpc/get_users"`,
    exec: () => api.getUsers(),
  },
  {
    name: 'ping',
    signature: 'ping()',
    description: 'Checks engine readiness, offline status, and round-trip latency.',
    defaultPayload: {},
    curl: `curl -X POST "https://resonate.local/rpc/ping"`,
    exec: () => api.ping(),
  },
  {
    name: 'resetDemo',
    signature: 'resetDemo()',
    description: 'Restores pristine initial personas, weights, posts, and clears spam/seen state.',
    defaultPayload: {},
    curl: `curl -X POST "https://resonate.local/rpc/reset_demo"`,
    exec: () => api.resetDemo(),
  },
];

function buildCurl(rpc) {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co';
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'YOUR_SUPABASE_PUBLISHABLE_KEY';
  const payload = rpc.defaultPayload;
  const rpcArgs = {
    getFeed: { p_user: payload.userId, p_limit: payload.limit },
    getPopularFeed: { p_limit: payload.limit },
    recordEvent: { p_user: payload.userId, p_post: payload.postId, p_type: payload.type },
    createUser: { p_name: payload.name, p_topics: payload.topics },
    setTrending: { p_topic: payload.topic, p_boost: payload.boost, p_minutes: payload.minutes },
    shiftInterests: { p_user: payload.userId, p_from: payload.fromTopic, p_to: payload.toTopic },
    injectSpam: { p_creator: payload.creator, p_count: payload.count },
  };
  if (rpc.name === 'getUsers') return `curl "${baseUrl}/rest/v1/users?select=id,name,is_demo,created_at" \\\n+  -H "apikey: ${publishableKey}" \\\n+  -H "Authorization: Bearer ${publishableKey}"`;
  if (rpc.name === 'getInterests') return `curl "${baseUrl}/rest/v1/interests?select=topic,weight,updated_at&user_id=eq.${payload.userId}&order=weight.desc" \\\n+  -H "apikey: ${publishableKey}" \\\n+  -H "Authorization: Bearer ${publishableKey}"`;
  const body = rpcArgs[rpc.name] || {};
  return `curl -X POST "${baseUrl}/rest/v1/rpc/${rpc.name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}" \\\n+  -H "apikey: ${publishableKey}" \\\n+  -H "Authorization: Bearer ${publishableKey}" \\\n+  -H "Content-Type: application/json" \\\n+  -d '${JSON.stringify(body)}'`;
}

export default function ApiDocs({ feedState }) {
  const [selectedRpc, setSelectedRpc] = useState(RPC_DOCS[0]);
  const [payloadText, setPayloadText] = useState(JSON.stringify(RPC_DOCS[0].defaultPayload, null, 2));
  const [responseOutput, setResponseOutput] = useState(null);
  const [execMs, setExecMs] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSelectRpc = (rpc) => {
    setSelectedRpc(rpc);
    setPayloadText(JSON.stringify(rpc.defaultPayload, null, 2));
    setResponseOutput(null);
    setErrorMsg(null);
  };

  const handleExecute = async () => {
    setErrorMsg(null);
    try {
      const parsed = payloadText.trim() ? JSON.parse(payloadText) : {};
      const t0 = performance.now();
      const res = await selectedRpc.exec(parsed);
      const dt = Math.max(1, Math.round(performance.now() - t0));
      setExecMs(dt);
      setResponseOutput(JSON.stringify(res, null, 2));
      await feedState.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid JSON payload');
    }
  };

  const handleCopyCurl = () => {
    navigator.clipboard?.writeText(selectedRpc.curl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="mb-6 resonate-card-glow rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <Code2 className="h-4 w-4" />
          <span>Supabase RPC Reference & Live Runner</span>
        </div>
        <h1 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-white">
          Resonate Engine API Docs
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Every endpoint below maps directly to <code className="font-mono text-cyan-300">src/services/api.js</code> and mirrors the Supabase PostgREST RPC contract.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Left RPC List */}
        <aside className="resonate-card rounded-2xl p-3 space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            11 Exposed RPC Functions
          </div>
          {RPC_DOCS.map((rpc) => {
            const active = rpc.name === selectedRpc.name;
            return (
              <button
                key={rpc.name}
                type="button"
                onClick={() => handleSelectRpc(rpc)}
                className={`flex w-full flex-col rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                    : 'border-transparent text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="font-mono text-xs font-bold text-cyan-300">{rpc.name}()</span>
                <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                  {rpc.description}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Interactive Try It Runner */}
        <section className="space-y-5">
          <div className="resonate-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-mono text-lg font-bold text-cyan-300">
                  {selectedRpc.signature}
                </h2>
                <p className="mt-1 text-sm text-slate-300">{selectedRpc.description}</p>
              </div>
              <button
                type="button"
                onClick={handleExecute}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_-4px_rgba(6,182,212,0.65)] hover:opacity-95 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Try It Now</span>
              </button>
            </div>

            {/* cURL Command */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                  <Terminal className="h-3.5 w-3.5 text-purple-400" />
                  <span>cURL Example</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyCurl}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#080D18] px-2 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060A12] p-3.5 font-mono text-xs leading-relaxed text-indigo-200">
                {buildCurl(selectedRpc)}
              </pre>
            </div>

            {/* Editable JSON Payload */}
            <div className="mt-5">
              <label htmlFor="rpc-payload" className="block text-xs font-semibold text-slate-300">
                Request Arguments (JSON)
              </label>
              <textarea
                id="rpc-payload"
                rows={4}
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-indigo-500/30 bg-[#060A12] p-3.5 font-mono text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Live Response Viewer */}
            {responseOutput !== null && (
              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-300">Live RPC Response</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    200 OK · {execMs}ms
                  </span>
                </div>
                <pre className="max-h-96 overflow-auto rounded-xl border border-emerald-500/30 bg-[#060A12] p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
                  {responseOutput}
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
