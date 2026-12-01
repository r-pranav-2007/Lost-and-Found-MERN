import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Hand,
  PackageCheck,
  PackageSearch,
  TrendingUp,
  Users,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import {
  Badge,
  Card,
  CardHeader,
  EmptyState,
  Skeleton,
  StatCard,
  StatCardSkeleton,
  TableSkeleton,
} from '../../components/ui';
import { CategoryDonut, MonthlyReportsChart, OutcomeBarChart } from '../../components/admin/Charts';
import Avatar from '../../components/Avatar';
import ItemImage from '../../components/ItemImage';
import MatchScore from '../../components/MatchScore';
import { timeAgo } from '../../utils/helpers';

const RING_TONE = { from: '#7C3AED', to: '#D946EF' };

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState({ reportsByCategory: [], reportsPerMonth: [] });
  const [recentReports, setRecentReports] = useState([]);
  const [pendingClaims, setPendingClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/reports'),
      api.get('/admin/claims', { params: { status: 'pending' } }),
    ])
      .then(([statsRes, reportsRes, claimsRes]) => {
        setStats(statsRes.data.stats);
        setCharts({
          reportsByCategory: statsRes.data.reportsByCategory,
          reportsPerMonth: statsRes.data.reportsPerMonth,
        });
        setRecentReports(reportsRes.data.reports.slice(0, 5));
        setPendingClaims(claimsRes.data.claims.slice(0, 5));
      })
      .catch((error) => toast.error(getErrorMessage(error, 'Could not load admin statistics')))
      .finally(() => setLoading(false));
  }, []);

  const thisMonth = charts.reportsPerMonth.at(-1)?.total ?? 0;

  return (
    <div className="space-y-8">
      {/* Stats */}
      <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {loading || !stats ? (
          Array.from({ length: 6 }, (_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon={Users} label="Total Users" value={stats.users} color="sky" />
            <StatCard
              icon={ClipboardList}
              label="Total Reports"
              value={stats.totalReports}
              trend={`${thisMonth} this month`}
            />
            <StatCard icon={PackageSearch} label="Lost Reports" value={stats.lost} color="rose" />
            <StatCard icon={PackageCheck} label="Found Reports" value={stats.found} color="emerald" />
            <StatCard
              icon={Hand}
              label="Pending Claims"
              value={stats.pendingClaims}
              color="amber"
              trend={stats.pendingClaims ? 'Need attention' : 'All reviewed'}
              trendUp={!stats.pendingClaims}
            />
            <StatCard icon={CheckCircle2} label="Recovered Items" value={stats.recovered} color="purple" />
          </>
        )}
      </section>

      {/* Charts row 1 */}
      <section className="grid gap-8 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Reports per month" subtitle="All lost & found reports over the last 6 months" />
          {loading ? <Skeleton className="h-[280px] w-full rounded-2xl" /> : <MonthlyReportsChart data={charts.reportsPerMonth} />}
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-gradient opacity-15 blur-2xl" />
          <CardHeader title="Recovery rate" subtitle="Share of all reports that were recovered" />
          {loading || !stats ? (
            <Skeleton className="mx-auto h-40 w-40 rounded-full" />
          ) : (
            <div className="relative flex flex-col items-center">
              <MatchScore score={stats.recoveryRate} size={168} stroke={14} textClassName="text-4xl" tone={RING_TONE} />
              <p className="mt-5 text-center text-sm font-medium text-slate-500">
                <span className="font-extrabold text-primary-700">{stats.recovered}</span> of{' '}
                <span className="font-extrabold text-primary-700">{stats.totalReports}</span> reports recovered
              </p>
              <div className="mt-5 grid w-full grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary-50 p-3 text-center">
                  <p className="text-xl font-extrabold text-primary-950">{stats.open}</p>
                  <p className="text-xs font-bold text-slate-500">Open</p>
                </div>
                <div className="rounded-xl bg-primary-50 p-3 text-center">
                  <p className="text-xl font-extrabold text-primary-950">{stats.claimed}</p>
                  <p className="text-xs font-bold text-slate-500">Being claimed</p>
                </div>
              </div>
            </div>
          )}
        </Card>
      </section>

      {/* Charts row 2 */}
      <section className="grid gap-8 xl:grid-cols-2">
        <Card>
          <CardHeader title="Reports by category" subtitle="What gets lost and found most on campus" />
          {loading ? <Skeleton className="h-56 w-full rounded-2xl" /> : <CategoryDonut data={charts.reportsByCategory} />}
        </Card>
        <Card>
          <CardHeader title="Lost vs Found vs Recovered" subtitle="Overall outcome of reports" />
          {loading || !stats ? (
            <Skeleton className="h-[260px] w-full rounded-2xl" />
          ) : (
            <OutcomeBarChart lost={stats.lost} found={stats.found} recovered={stats.recovered} />
          )}
        </Card>
      </section>

      {/* Mini tables */}
      <section className="grid gap-8 xl:grid-cols-2">
        <Card padding={false} className="overflow-hidden">
          <div className="p-6 pb-0">
            <CardHeader
              title="Recent reports"
              action={
                <Link to="/admin/reports" className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:text-primary-700">
                  Manage <ArrowRight size={15} />
                </Link>
              }
              className="mb-4"
            />
          </div>
          {loading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : recentReports.length === 0 ? (
            <div className="p-6 pt-0">
              <EmptyState icon={ClipboardList} title="No reports yet" className="py-10" />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table !min-w-[520px]">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Reported</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((report) => (
                    <tr key={report._id}>
                      <td>
                        <Link to={`/items/${report._id}`} className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                            <ItemImage report={report} iconSize={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[160px] truncate font-bold text-primary-950 hover:text-primary-700">{report.itemName}</p>
                            <p className="max-w-[160px] truncate text-xs text-slate-400">{report.reportedBy?.name}</p>
                          </div>
                        </Link>
                      </td>
                      <td>
                        <Badge variant={report.type} />
                      </td>
                      <td>
                        <Badge variant={report.status} />
                      </td>
                      <td className="text-xs">{timeAgo(report.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card padding={false} className="overflow-hidden">
          <div className="p-6 pb-0">
            <CardHeader
              title="Pending claims"
              action={
                <Link to="/admin/claims" className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:text-primary-700">
                  Review <ArrowRight size={15} />
                </Link>
              }
              className="mb-4"
            />
          </div>
          {loading ? (
            <TableSkeleton rows={5} columns={3} />
          ) : pendingClaims.length === 0 ? (
            <div className="p-6 pt-0">
              <EmptyState icon={TrendingUp} title="No pending claims" description="Everything has been reviewed." className="py-10" />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table !min-w-[520px]">
                <thead>
                  <tr>
                    <th>Claimant</th>
                    <th>Item</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingClaims.map((claim) => (
                    <tr key={claim._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar user={claim.claimant} size="sm" />
                          <span className="max-w-[140px] truncate font-bold text-primary-950">{claim.claimant?.name}</span>
                        </div>
                      </td>
                      <td>
                        {claim.report ? (
                          <Link to={`/items/${claim.report._id}`} className="block max-w-[160px] truncate font-semibold text-primary-700 hover:underline">
                            {claim.report.itemName}
                          </Link>
                        ) : (
                          'Deleted item'
                        )}
                      </td>
                      <td className="text-xs">{timeAgo(claim.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
