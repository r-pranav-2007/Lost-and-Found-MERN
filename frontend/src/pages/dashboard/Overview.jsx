import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  Hand,
  Inbox,
  PackageCheck,
  PackageSearch,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { emitUnreadChanged } from '../../hooks/useUnreadCount';
import { Button, Card, CardHeader, EmptyState, ListSkeleton, StatCard, StatCardSkeleton } from '../../components/ui';
import ItemCard, { ItemCardSkeleton } from '../../components/ItemCard';
import MatchScore from '../../components/MatchScore';
import { cn, notificationLink, parseMatchPercent, timeAgo } from '../../utils/helpers';

const ACTIVITY_STYLES = {
  lost: { icon: PackageSearch, dot: 'bg-rose-500', box: 'bg-rose-50 text-rose-600' },
  found: { icon: PackageCheck, dot: 'bg-emerald-500', box: 'bg-emerald-50 text-emerald-600' },
  claim: { icon: Hand, dot: 'bg-primary-500', box: 'bg-primary-50 text-primary-600' },
  received: { icon: Inbox, dot: 'bg-sky-500', box: 'bg-sky-50 text-sky-600' },
  approved: { icon: CheckCircle2, dot: 'bg-emerald-500', box: 'bg-emerald-50 text-emerald-600' },
  rejected: { icon: XCircle, dot: 'bg-rose-500', box: 'bg-rose-50 text-rose-600' },
};

export default function Overview() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ reports: [], claims: [], notifications: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/reports/my'), api.get('/claims/my'), api.get('/notifications', { params: { limit: 50 } })])
      .then(([reports, claims, notifications]) =>
        setData({
          reports: reports.data.reports,
          claims: claims.data.claims,
          notifications: notifications.data.notifications,
        })
      )
      .catch((error) => toast.error(getErrorMessage(error, 'Could not load your dashboard')))
      .finally(() => setLoading(false));
  }, []);

  const { reports, claims, notifications } = data;

  const stats = useMemo(
    () => ({
      lost: reports.filter((r) => r.type === 'lost').length,
      found: reports.filter((r) => r.type === 'found').length,
      activeClaims: claims.filter((c) => c.status === 'pending').length,
      recovered:
        reports.filter((r) => r.status === 'recovered').length + claims.filter((c) => c.status === 'approved').length,
    }),
    [reports, claims]
  );

  const matchAlerts = notifications.filter((n) => n.type === 'match').slice(0, 4);

  // Merge reports, claims and claim notifications into one timeline
  const activity = useMemo(() => {
    const items = [
      ...reports.map((r) => ({
        id: `r-${r._id}`,
        kind: r.type,
        text: (
          <>
            You reported a <b>{r.type}</b> item: <b>{r.itemName}</b>
          </>
        ),
        date: r.createdAt,
        to: `/items/${r._id}`,
      })),
      ...claims.map((c) => ({
        id: `c-${c._id}`,
        kind: c.status === 'pending' ? 'claim' : c.status,
        text:
          c.status === 'pending' ? (
            <>
              You claimed <b>{c.report?.itemName || 'an item'}</b>
            </>
          ) : (
            <>
              Your claim on <b>{c.report?.itemName || 'an item'}</b> was <b>{c.status}</b>
            </>
          ),
        date: c.status === 'pending' ? c.createdAt : c.updatedAt,
        to: c.report ? `/items/${c.report._id}` : '/dashboard/claims',
      })),
      ...notifications
        .filter((n) => n.type === 'claim')
        .map((n) => ({
          id: `n-${n._id}`,
          kind: 'received',
          text: n.message,
          date: n.createdAt,
          to: '/dashboard/claims-received',
        })),
    ];
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 7);
  }, [reports, claims, notifications]);

  const openAlert = async (notification) => {
    if (!notification.isRead) {
      api.put(`/notifications/${notification._id}/read`).then(emitUnreadChanged).catch(() => {});
    }
    navigate(notificationLink(notification));
  };

  // Admins see their full name ("FindIt Admin"), students their first name
  const displayName = isAdmin ? user?.name || 'Admin' : user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-8">
      {isAdmin && (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary-200 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 text-sm font-semibold text-primary-950">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
              <ShieldCheck size={18} />
            </span>
            You&apos;re signed in as Admin
          </p>
          <Button as={Link} to="/admin" size="sm" iconRight={ArrowRight}>
            Go to Admin Panel
          </Button>
        </div>
      )}

      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-gradient p-8 shadow-glow-lg sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-primary-950/30 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-8 hidden h-20 w-20 rotate-12 rounded-3xl border-2 border-white/25 md:block animate-float" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Welcome back, <span className="whitespace-nowrap">{displayName}&nbsp;👋</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm font-medium text-white/85 sm:text-base">
              Here&apos;s what&apos;s happening with your items. Our smart matcher is watching every new report for you.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/report?type=lost"
              className="btn bg-white text-primary-700 shadow-lg hover:-translate-y-0.5 hover:shadow-2xl"
            >
              <PackageSearch size={18} /> Report Lost
            </Link>
            <Link
              to="/report?type=found"
              className="btn border border-white/40 bg-white/10 text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/20"
            >
              <PackageCheck size={18} /> Report Found
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon={PackageSearch} label="My Lost Reports" value={stats.lost} color="rose" />
            <StatCard icon={PackageCheck} label="My Found Reports" value={stats.found} color="emerald" />
            <StatCard
              icon={Hand}
              label="Active Claims"
              value={stats.activeClaims}
              color="amber"
              trend={stats.activeClaims ? 'Awaiting review' : undefined}
            />
            <StatCard icon={CheckCircle2} label="Items Recovered" value={stats.recovered} color="purple" />
          </>
        )}
      </section>

      <section className="grid gap-8 xl:grid-cols-5">
        {/* Smart match alerts */}
        <Card className="relative overflow-hidden xl:col-span-3">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-gradient opacity-10 blur-2xl" />
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white shadow-glow">
                  <Sparkles size={16} />
                </span>
                Smart Match Alerts
              </span>
            }
            subtitle="Found items our engine thinks could be yours"
            action={
              <Link to="/dashboard/notifications" className="text-sm font-bold text-primary-600 hover:text-primary-700">
                View all
              </Link>
            }
          />
          {loading ? (
            <ListSkeleton rows={3} />
          ) : matchAlerts.length === 0 ? (
            <EmptyState
              icon={ScanSearch}
              title="No match alerts yet"
              description="When someone reports an item similar to one you lost, it will appear here."
              className="py-10"
            />
          ) : (
            <ul className="relative space-y-3">
              {matchAlerts.map((alert) => {
                const percent = parseMatchPercent(alert.title);
                return (
                  <li key={alert._id}>
                    <button
                      type="button"
                      onClick={() => openAlert(alert)}
                      className={cn(
                        'group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft',
                        alert.isRead ? 'border-primary-100 bg-white' : 'border-primary-200 bg-primary-50/70'
                      )}
                    >
                      {percent !== null ? (
                        <MatchScore score={percent} size={54} stroke={5} textClassName="text-xs" />
                      ) : (
                        <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-brand-gradient text-white">
                          <Sparkles size={20} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-primary-950">
                            {alert.relatedReport?.itemName || alert.title}
                          </span>
                          {!alert.isRead && (
                            <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                              New
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs font-medium text-slate-500">{alert.message}</span>
                        <span className="mt-1 block text-[11px] font-semibold text-primary-400">{timeAgo(alert.createdAt)}</span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-bold text-primary-700 ring-1 ring-primary-100 transition-colors group-hover:bg-primary-600 group-hover:text-white sm:inline-flex">
                        View item <ArrowRight size={14} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Recent activity */}
        <Card className="xl:col-span-2">
          <CardHeader title="Recent Activity" subtitle="Your latest reports and claim updates" />
          {loading ? (
            <ListSkeleton rows={5} />
          ) : activity.length === 0 ? (
            <EmptyState icon={Inbox} title="No activity yet" description="Report or claim an item to get started." className="py-10" />
          ) : (
            <ol className="relative space-y-1">
              <span className="absolute bottom-4 left-[21px] top-4 w-px bg-primary-100" aria-hidden />
              {activity.map((item) => {
                const style = ACTIVITY_STYLES[item.kind] || ACTIVITY_STYLES.claim;
                return (
                  <li key={item.id}>
                    <Link to={item.to} className="relative flex items-start gap-4 rounded-xl p-1.5 transition-colors hover:bg-primary-50/60">
                      <span className={cn('relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-4 ring-white', style.box)}>
                        <style.icon size={15} />
                        <span className={cn('absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2 ring-white', style.dot)} />
                      </span>
                      <span className="min-w-0 flex-1 pt-0.5">
                        <span className="block text-sm font-medium text-slate-600 [&_b]:font-bold [&_b]:text-primary-950">
                          {item.text}
                        </span>
                        <span className="text-[11px] font-semibold text-primary-400">{timeAgo(item.date)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </section>

      {/* Recent reports */}
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">My Recent Reports</h2>
            <p className="text-sm font-medium text-slate-500">The latest items you reported</p>
          </div>
          <Button as={Link} to="/dashboard/reports" variant="secondary" size="sm" iconRight={ArrowRight}>
            View all
          </Button>
        </div>
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={FilePlus2}
            title="You haven't reported anything yet"
            description="Lost something or found an item on campus? Report it in under a minute."
            action={
              <Button as={Link} to="/report" icon={FilePlus2}>
                Report an item
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {reports.slice(0, 4).map((report) => (
              <ItemCard key={report._id} report={{ ...report, reportedBy: user }} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
