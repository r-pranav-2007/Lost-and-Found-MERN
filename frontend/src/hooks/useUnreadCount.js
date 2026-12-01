import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const UNREAD_EVENT = 'findit:unread-changed';

/** Tell every bell/badge on screen to refetch the unread count (call after marking read). */
export const emitUnreadChanged = () => window.dispatchEvent(new Event(UNREAD_EVENT));

// Unread notification count; refreshes on route change and whenever emitUnreadChanged() fires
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

  return count;
}
