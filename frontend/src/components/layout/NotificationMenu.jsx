import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, BellRing, CheckCheck, CheckCircle2, Inbox, Sparkles } from 'lucide-react';
import api from '../../api/axios';
import useClickOutside from '../../hooks/useClickOutside';
import { Loader } from '../ui';
import { cn, notificationLink, timeAgo } from '../../utils/helpers';

const TYPE_STYLES = {
  match: { icon: Sparkles, className: 'bg-brand-gradient text-white' },
  claim: { icon: Inbox, className: 'bg-sky-100 text-sky-600' },
  claim_update: { icon: CheckCircle2, className: 'bg-emerald-100 text-emerald-600' },
  system: { icon: Bell, className: 'bg-primary-100 text-primary-600' },
};

// Bell button with unread badge and a dropdown of the latest notifications
export default function NotificationMenu({ unread, onUnreadChange }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(containerRef, close, open);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setLoading(true);
    try {
      const { data } = await api.get('/notifications', { params: { limit: 6 } });
      setNotifications(data.notifications);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const openNotification = async (notification) => {
    setOpen(false);
    if (!notification.isRead) {
      try {
        await api.put(`/notifications/${notification._id}/read`);
        onUnreadChange();
      } catch {
        /* navigation still proceeds even if marking as read fails */
      }
    }
    navigate(notificationLink(notification));
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
      onUnreadChange();
    } catch {
      /* keep current state; the badge refreshes on next navigation */
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={toggle}
        className={cn(
          'relative flex h-10 w-10 items-center justify-center rounded-xl text-primary-700 transition-all hover:bg-primary-50',
          open && 'bg-primary-50'
        )}
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
      >
        {unread > 0 ? <BellRing size={20} /> : <Bell size={20} />}
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-accent-500 to-rose-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-4 top-20 z-50 overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card-hover animate-scale-in sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-96">
          <div className="flex items-center justify-between border-b border-primary-50 px-5 py-4">
            <div>
              <p className="text-sm font-bold text-primary-950">Notifications</p>
              <p className="text-xs font-medium text-slate-500">{unread ? `${unread} unread` : 'You are all caught up'}</p>
            </div>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-50"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <Loader size="sm" className="py-10" />
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-400">
                  <Bell size={22} />
                </div>
                <p className="text-sm font-semibold text-slate-500">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const style = TYPE_STYLES[notification.type] || TYPE_STYLES.system;
                const Icon = style.icon;
                return (
                  <button
                    key={notification._id}
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-primary-50 px-5 py-4 text-left transition-colors last:border-0 hover:bg-primary-50/60',
                      !notification.isRead && 'bg-primary-50/40'
                    )}
                  >
                    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', style.className)}>
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold text-primary-950">{notification.title}</span>
                        {!notification.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-accent-500" />}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs font-medium text-slate-500">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold text-primary-400">
                        {timeAgo(notification.createdAt)}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <Link
            to="/dashboard/notifications"
            onClick={close}
            className="block border-t border-primary-50 bg-primary-50/40 px-5 py-3 text-center text-xs font-bold text-primary-700 transition-colors hover:bg-primary-50"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
