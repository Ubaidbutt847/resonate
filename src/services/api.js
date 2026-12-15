import { supabase } from '../lib/supabase';

export const ALL_TOPICS = [
  'Cricket', 'Tech', 'Music', 'Gaming', 'Design', 'AI', 'Science', 'Space',
  'Finance', 'Fitness', 'Cinema', 'Photography',
];

const forceOfflineKey = 'forceOffline';

function throwIfError(error, operation) {
  if (error) {
    const detail = error.message || String(error);
    throw new Error(`Supabase ${operation} failed: ${detail}`);
  }
}

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args);
  throwIfError(error, `RPC ${name}`);
  return data;
}

export async function getUsers() {
  const { data, error } = await supabase.from('users').select('id, name, is_demo, created_at').order('is_demo', { ascending: false }).order('created_at', { ascending: true });
  throwIfError(error, 'select users');
  return data || [];
}

export async function getInterests(userId) {
  const { data, error } = await supabase.from('interests').select('topic, weight, updated_at').eq('user_id', userId).order('weight', { ascending: false });
  throwIfError(error, 'select interests');
  return data || [];
}

export async function getFeed(userId, limit = 20) {
  return (await rpc('get_feed', { p_user: userId, p_limit: limit })) || [];
}

export async function getPopularFeed(limit = 20) {
  return (await rpc('get_popular_feed', { p_limit: limit })) || [];
}

export async function recordEvent(userId, postId, type) {
  return rpc('record_event', { p_user: userId, p_post: postId, p_type: type });
}

export async function createUser(name, topics = []) {
  return rpc('create_user', { p_name: name, p_topics: topics });
}

export async function setTrending(topic, boost = 1.0, minutes = 30) {
  return rpc('set_trending', { p_topic: topic, p_boost: boost, p_minutes: minutes });
}

export async function shiftInterests(userId, fromTopic, toTopic) {
  return rpc('shift_interests', { p_user: userId, p_from: fromTopic, p_to: toTopic });
}

export async function injectSpam(creator = '@SpamBot99', count = 30) {
  return rpc('inject_spam', { p_creator: creator, p_count: count });
}

export async function resetDemo() {
  return rpc('reset_demo');
}

export async function ping() {
  return rpc('ping');
}

export function setOfflineMode(enabled) {
  const value = Boolean(enabled);
  try {
    localStorage.setItem(forceOfflineKey, String(value));
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
  return value;
}

export function getOfflineMode() {
  try {
    return localStorage.getItem(forceOfflineKey) === 'true';
  } catch {
    return false;
  }
}

export async function getTrendingTopics() {
  const { data, error } = await supabase.from('trending').select('topic, boost, expires_at').gt('expires_at', new Date().toISOString());
  throwIfError(error, 'select trending topics');
  return (data || []).map(({ topic, boost, expires_at: expiresAt }) => ({ topic, boost, expiresAt }));
}

export async function getEventsLog() {
  // RLS intentionally denies direct event reads; this UI helper has no privileged RPC.
  return [];
}

export async function runDiagnosticSuite() {
  const start = performance.now();
  const [users, pingResult] = await Promise.all([getUsers(), ping()]);
  const elapsed = Math.max(1, Math.round(performance.now() - start));
  return [
    { id: 1, name: 'Persona Registry Hydration', detail: `${users.length} personas loaded from Supabase`, passed: users.length >= 1, latencyMs: elapsed },
    { id: 2, name: 'RPC Ping & Health Telemetry', detail: 'Supabase ping RPC responded', passed: pingResult != null, latencyMs: elapsed },
  ];
}
