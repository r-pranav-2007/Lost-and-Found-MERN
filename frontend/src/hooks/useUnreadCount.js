import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const UNREAD_EVENT = 'findit:unread-changed';
const POLL_INTERVAL_MS = 30 * 1000;

/** Tell every bell/badge on screen to refetch the unread count (call after marking read). */
export const emitUnreadChanged = () => window.dispatchEvent(new Event(UNREAD_EVENT));

// Unread notification count; refreshes on route change, every 30s, when the tab regains
// focus, and whenever emitUnreadChanged() fires
export default function useUnreadCount() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);

  const fetchCount = useCallback(async () => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications/unread-count');
      setCount(data.count);
    } catch {
      setCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCount();
  }, [pathname, fetchCount]);

  useEffect(() => {
    window.addEventListener(UNREAD_EVENT, fetchCount);
    return () => window.removeEventListener(UNREAD_EVENT, fetchCount);
  }, [fetchCount]);

  // Poll while the tab is visible, and refresh immediately when the user comes back to it
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') fetchCount();
    }, POLL_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchCount();
    };
    window.addEventListener('focus', fetchCount);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', fetchCount);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isAuthenticated, fetchCount]);

  return count;
}
