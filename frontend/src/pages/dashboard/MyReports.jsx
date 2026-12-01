import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FilePlus2, LayoutGrid, List, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Badge, Button, Card, ChipGroup, EmptyState, TableSkeleton, Tabs } from '../../components/ui';
import ItemCard, { ItemCardSkeleton } from '../../components/ItemCard';
import ItemImage from '../../components/ItemImage';
import ConfirmModal from '../../components/ConfirmModal';
import { cn, formatDate } from '../../utils/helpers';

const VIEW_KEY = 'findit_reports_view';

const STATUS_CHIPS = [
  { value: '', label: 'Any status' },
  { value: 'open', label: 'Open', dot: 'bg-amber-500' },
  { value: 'claimed', label: 'Claimed', dot: 'bg-sky-500' },
  { value: 'recovered', label: 'Recovered', dot: 'bg-emerald-500' },
];

const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'table' ? 'table' : 'grid';
  } catch {
    return 'grid';
  }
};

export default function MyReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('');
  const [view, setView] = useState(readView);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get('/reports/my')
      .then(({ data }) => setReports(data.reports.map((r) => ({ ...r, reportedBy: user }))))
      .catch((error) => toast.error(getErrorMessage(error, 'Could not load your reports')))
      .finally(() => setLoading(false));
  }, [user]);

  const changeView = (next) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* preference simply isn't remembered */
    }
  };

  const filtered = useMemo(
    () => reports.filter((r) => (type === 'all' || r.type === type) && (!status || r.status === status)),
    [reports, type, status]
  );

  const counts = {
    all: reports.length,
    lost: reports.filter((r) => r.type === 'lost').length,
    found: reports.filter((r) => r.type === 'found').length,
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/reports/${toDelete._id}`);
      setReports((list) => list.filter((r) => r._id !== toDelete._id));
      toast.success('Report deleted');
      setToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the report'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4">
          <Tabs
            value={type}
            onChange={setType}
            options={[
              { value: 'all', label: 'All', count: counts.all },
              { value: 'lost', label: 'Lost', count: counts.lost },
              { value: 'found', label: 'Found', count: counts.found },
            ]}
          />
          <ChipGroup options={STATUS_CHIPS} value={status} onChange={setStatus} />
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl bg-primary-50 p-1 ring-1 ring-primary-100" aria-label="View mode">
            {[
              { value: 'grid', icon: LayoutGrid, label: 'Grid view' },
              { value: 'table', icon: List, label: 'Table view' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => changeView(option.value)}
                aria-label={option.label}
                aria-pressed={view === option.value}
                className={cn(
                  'flex h-9 w-10 items-center justify-center rounded-lg transition-all',
                  view === option.value ? 'bg-white text-primary-700 shadow-soft' : 'text-primary-400 hover:text-primary-700'
                )}
              >
                <option.icon size={18} />
              </button>
            ))}
          </div>
          <Button as={Link} to="/report" icon={FilePlus2}>
            New report
          </Button>
        </div>
      </Card>

      {/* Content */}
      {loading ? (
        view === 'grid' ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }, (_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <Card padding={false}>
            <TableSkeleton rows={6} columns={6} />
          </Card>
        )
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title={reports.length ? 'No reports match these filters' : "You haven't reported any items yet"}
          description={
            reports.length
              ? 'Try another tab or status.'
              : 'Report a lost or found item and our smart matcher will start working for you.'
          }
          action={
            <Button as={Link} to="/report" icon={FilePlus2}>
              Report an item
            </Button>
          }
        />
      ) : view === 'grid' ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((report) => (
            <ItemCard key={report._id} report={report} />
          ))}
        </div>
      ) : (
        <Card padding={false} className="overflow-hidden">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((report) => (
                  <tr key={report._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                          <ItemImage report={report} iconSize={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-bold text-primary-950">{report.itemName}</p>
                          <p className="max-w-[220px] truncate text-xs text-slate-400">{report.location}</p>
                        </div>
                        {report.pendingClaims > 0 && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-700">
                            {report.pendingClaims} claim{report.pendingClaims > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <Badge variant={report.type} />
                    </td>
                    <td>{report.category}</td>
                    <td>
                      <Badge variant={report.status} />
                    </td>
                    <td>{formatDate(report.date)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Link to={`/items/${report._id}`} className="icon-btn" title="View" aria-label="View">
                          <Eye size={17} />
                        </Link>
                        <Link to={`/report/edit/${report._id}`} className="icon-btn" title="Edit" aria-label="Edit">
                          <Pencil size={17} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(report)}
                          className="icon-btn-danger"
                          title="Delete"
                          aria-label="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this report?"
        description="The report, its claims and related notifications will be removed permanently."
        confirmLabel="Delete report"
        confirmIcon={Trash2}
      >
        {toDelete && (
          <div className="flex items-center gap-4 rounded-xl border border-rose-100 bg-rose-50/60 p-4">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
              <ItemImage report={toDelete} iconSize={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold text-primary-950">{toDelete.itemName}</p>
              <p className="truncate text-sm font-medium text-slate-500">{toDelete.location}</p>
            </div>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
