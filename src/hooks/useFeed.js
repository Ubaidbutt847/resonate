import { useState, useEffect, useCallback } from 'react';
import {
  getUsers,
  getInterests,
  getFeed,
  getPopularFeed,
  recordEvent,
  getOfflineMode,
  setOfflineMode as setApiOfflineMode,
  getTrendingTopics,
  getEventsLog,
} from '../services/api';

const FEED_CACHE_KEY = 'resonate_offline_feed_cache_v1';
const ACTIVE_USER_KEY = 'resonate_active_user_v1';

export function useFeed(initialUserId) {
  const [users, setUsers] = useState([]);
  const [activeUserId, setActiveUserId] = useState(() => {
    if (initialUserId) return initialUserId;
    try {
      return localStorage.getItem(ACTIVE_USER_KEY) || 'aarav';
    } catch {
      return 'aarav';
    }
  });
  const [interests, setInterests] = useState([]);
  const [feed, setFeed] = useState([]);
  const [popularFeed, setPopularFeed] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [eventsLog, setEventsLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineModeState] = useState(() => getOfflineMode());
  const [usingCache, setUsingCache] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);

  const selectUser = useCallback((userId) => {
    setActiveUserId(userId);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, userId);
    } catch {
      // ignore
    }
  }, []);

  const refresh = useCallback(
    async (overrideUserId) => {
      const targetUserId = overrideUserId || activeUserId;
      try {
        const isOffline = getOfflineMode();
        setOfflineModeState(isOffline);

        if (isOffline) {
          const cachedRaw = localStorage.getItem(FEED_CACHE_KEY);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            if (cached[targetUserId]) {
              setUsers(cached.users || []);
              setInterests(cached[targetUserId].interests || []);
              setFeed(cached[targetUserId].feed || []);
              setPopularFeed(cached.popularFeed || []);
              setUsingCache(true);
              setLoading(false);
              return;
            }
          }
        }

        let usersData, interestsData, feedData, popularData, trendingData, logs;
        try {
          [usersData, interestsData, feedData, popularData, trendingData, logs] = await Promise.all([
            getUsers(),
            getInterests(targetUserId),
            getFeed(targetUserId, 10),
            getPopularFeed(10),
            getTrendingTopics(),
            getEventsLog(),
          ]);
        } catch (error) {
          const cachedRaw = localStorage.getItem(FEED_CACHE_KEY);
          const cached = cachedRaw ? JSON.parse(cachedRaw) : null;
          if (cached?.[targetUserId]) {
            setUsers(cached.users || []);
            setInterests(cached[targetUserId].interests || []);
            setFeed(cached[targetUserId].feed || []);
            setPopularFeed(cached.popularFeed || []);
            setUsingCache(true);
            setOfflineModeState(true);
            setLastFeedback({ type: 'offline', message: `Connection failed; showing cached feed. ${error?.message || ''}`, ts: Date.now() });
            setLoading(false);
            return;
          }
          throw error;
        }

        const resolvedUser = usersData.find((u) => u.id === targetUserId) ? targetUserId : usersData[0]?.id || 'aarav';
        if (resolvedUser !== targetUserId) {
          selectUser(resolvedUser);
        }

        setUsers(usersData);
        setInterests(interestsData);
        setFeed(feedData);
        setPopularFeed(popularData);
        setTrendingTopics(trendingData);
        setEventsLog(logs);
        setUsingCache(false);

        // Save snapshot in localStorage for offline fallback
        try {
          const prevRaw = localStorage.getItem(FEED_CACHE_KEY);
          const prev = prevRaw ? JSON.parse(prevRaw) : {};
          prev.users = usersData;
          prev.popularFeed = popularData;
          prev[resolvedUser] = {
            interests: interestsData,
            feed: feedData,
            cachedAt: Date.now(),
          };
          localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(prev));
        } catch {
          // ignore cache error
        }
      } finally {
        setLoading(false);
      }
    },
    [activeUserId, selectUser]
  );

  useEffect(() => {
    refresh(activeUserId);
  }, [activeUserId, refresh]);

  const handleAction = useCallback(
    async (postId, type) => {
      if (getOfflineMode()) {
        setLastFeedback({
          type: 'offline',
          message: 'Offline mode active — serving cached personalized feed',
          ts: Date.now(),
        });
        return;
      }

      const res = await recordEvent(activeUserId, postId, type);
      if (res.ok) {
        setLastFeedback({
          type,
          topic: res.event.topic,
          label: res.event.label,
          message: `${res.event.topic} weight updated (${res.event.label})`,
          ts: Date.now(),
        });
        await refresh(activeUserId);
      }
    },
    [activeUserId, refresh]
  );

  const toggleOfflineMode = useCallback(
    async (nextValue) => {
      const target = typeof nextValue === 'boolean' ? nextValue : !offlineMode;
      setApiOfflineMode(target);
      setOfflineModeState(target);
      await refresh(activeUserId);
    },
    [activeUserId, offlineMode, refresh]
  );

  const activeUser = users.find((u) => u.id === activeUserId) || users[0] || null;

  return {
    users,
    activeUser,
    activeUserId,
    selectUser,
    interests,
    feed,
    popularFeed,
    trendingTopics,
    eventsLog,
    loading,
    offlineMode,
    usingCache,
    lastFeedback,
    refresh,
    handleAction,
    toggleOfflineMode,
  };
}
