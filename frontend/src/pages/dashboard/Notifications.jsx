import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck, CheckCircle2, ChevronRight, Hand, Sparkles, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { emitUnreadChanged } from '../../hooks/useUnreadCount';
import { Button, Card, EmptyState, ListSkeleton, Tabs } from '../../components/ui';
import { cn, notificationLink, timeAgo } from '../../utils/helpers';

const iconFor = (notification) => {
  switch (notification.type) {
    case 'match':
      return { icon: Sparkles, className: 'bg-brand-gradient text-white shadow-glow' };
    case 'claim':
      return { icon: Hand, className: 'bg-sky-100 text-sky-600' };
    case 'claim_update':
      return /approved/i.test(notification.title)
        ? { icon: CheckCircle2, className: 'bg-emerald-100 text-emerald-600' }
        : { icon: XCircle, className: 'bg-rose-100 text-rose-600' };
    default:
      return { icon: Bell, className: 'bg-primary-100 text-primary-600' };
  }
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    api
      .get('/notifications', { params: { limit: 100 } })
      .then(({ data }) => setNotifications(data.notifications))
      .catch((error) => toast.error(getErrorMessage(error, 'Could not load notifications')))
      .finally(() => setLoading(false));
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const visible = useMemo(() => {
    if (tab === 'unread') return notifications.filter((n) => !n.isRead);
    if (tab === 'match') return notifications.filter((n) => n.type === 'match');
    return notifications;
  }, [notifications, tab]);

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      setNotifications((list) => list.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n)));
      try {
        await api.put(`/notifications/${notification._id}/read`);
        emitUnreadChanged();
      } catch {
        /* navigation still proceeds */
      }
    }
    navigate(notificationLink(notification));
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.put('/notifications/read-all');
      setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
      emitUnreadChanged();
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update notifications'));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all', label: 'All', count: notifications.length },
            { value: 'unread', label: 'Unread', count: unreadCount },
            { value: 'match', label: 'Matches', icon: Sparkles },
          ]}
        />
        <Button variant="secondary" icon={CheckCheck} onClick={markAllRead} loading={markingAll} disabled={!unreadCount}>
          Mark all as read
        </Button>
      </div>

      {loading ? (
        <Card>
          <ListSkeleton rows={6} />
        </Card>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={tab === 'unread' ? CheckCheck : BellOff}
          title={tab === 'unread' ? "You're all caught up!" : tab === 'match' ? 'No match alerts yet' : 'No notifications yet'}
          description={
            tab === 'match'
              ? 'We will alert you as soon as someone reports an item similar to yours.'
              : 'Updates about matches and claims will appear here.'
          }
        />
      ) : (
        <Card padding={false} className="overflow-hidden">
          <ul className="divide-y divide-primary-50">
            {visible.map((notification) => {
              const { icon: Icon, className } = iconFor(notification);
              return (
                <li key={notification._id}>
                  <button
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={cn(
                      'group flex w-full items-start gap-4 px-5 py-5 text-left transition-colors sm:px-6',
                      notification.isRead ? 'bg-white hover:bg-primary-50/40' : 'bg-primary-50/70 hover:bg-primary-50'
                    )}
                  >
                    <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', className)}>
                      <Icon size={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn('text-sm text-primary-950', notification.isRead ? 'font-semibold' : 'font-extrabold')}>
                          {notification.title}
                        </span>
                        {!notification.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-accent-500" aria-label="Unread" />}
                      </span>
                      <span className="mt-1 block text-sm font-medium text-slate-500">{notification.message}</span>
                      <span className="mt-1.5 block text-xs font-semibold text-primary-400">{timeAgo(notification.createdAt)}</span>
                    </span>
                    <ChevronRight
                      size={18}
                      className="mt-3 shrink-0 text-primary-300 transition-transform group-hover:translate-x-1 group-hover:text-primary-600"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
