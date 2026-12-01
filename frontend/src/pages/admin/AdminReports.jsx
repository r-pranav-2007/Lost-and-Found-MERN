import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleDot, ClipboardList, Eye, LayoutGrid, Search, Tag, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import useDebounce from '../../hooks/useDebounce';
import { Badge, Card, EmptyState, Input, Select, TableSkeleton } from '../../components/ui';
import Avatar from '../../components/Avatar';
import ItemImage from '../../components/ItemImage';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';

const PAGE_SIZE = 10;

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/admin/reports', {
        params: {
          search: debouncedSearch || undefined,
          type: type || undefined,
          status: status || undefined,
          category: category || undefined,
        },
      })
      .then(({ data }) => {
        if (cancelled) return;
        setReports(data.reports);
        setPage(1);
      })
      .catch((error) => !cancelled && toast.error(getErrorMessage(error, 'Could not load reports')))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, type, status, category]);

  const pages = Math.max(Math.ceil(reports.length / PAGE_SIZE), 1);
  const visible = reports.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/reports/${toDelete._id}`);
      setReports((list) => list.filter((r) => r._id !== toDelete._id));
      toast.success('Report deleted');
      setToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete report'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
          <Input
            icon={Search}
            placeholder="Search item, description or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search reports"
          />
          <Select
            icon={LayoutGrid}
            aria-label="Type"
            placeholder="All types"
            options={[
              { value: 'lost', label: 'Lost' },
              { value: 'found', label: 'Found' },
            ]}
            value={type}
            onChange={(e) => setType(e.target.value)}
          />
          <Select
            icon={CircleDot}
            aria-label="Status"
            placeholder="Any status"
            options={[
              { value: 'open', label: 'Open' },
              { value: 'claimed', label: 'Claimed' },
              { value: 'recovered', label: 'Recovered' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
          <Select
            icon={Tag}
            aria-label="Category"
            placeholder="All categories"
            options={CATEGORIES}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
      </Card>

      <Card padding={false} className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-primary-50 px-6 py-4">
          <p className="text-sm font-bold text-primary-950">
            {loading ? 'Loading…' : `${reports.length} report${reports.length === 1 ? '' : 's'}`}
          </p>
        </div>
        {loading ? (
          <TableSkeleton rows={8} columns={7} />
        ) : reports.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={ClipboardList} title="No reports found" description="Try adjusting the search or filters." />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Reported by</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((report) => (
                  <tr key={report._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                          <ItemImage report={report} iconSize={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[200px] truncate font-bold text-primary-950">{report.itemName}</p>
                          <p className="max-w-[200px] truncate text-xs text-slate-400">{report.location}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar user={report.reportedBy} size="sm" />
                        <div className="min-w-0">
                          <p className="max-w-[150px] truncate font-semibold text-slate-700">{report.reportedBy?.name || 'Deleted user'}</p>
                          <p className="max-w-[150px] truncate text-xs text-slate-400">{report.reportedBy?.email}</p>
                        </div>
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
                        <button type="button" onClick={() => setToDelete(report)} className="icon-btn-danger" title="Delete" aria-label="Delete">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination page={page} pages={pages} onChange={setPage} />

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this report?"
        description="The report and all its claims, notifications and recovery records will be permanently removed."
        confirmLabel="Delete report"
        confirmIcon={Trash2}
      >
        {toDelete && (
          <p className="rounded-xl border border-rose-100 bg-rose-50/60 p-4 text-sm font-semibold text-slate-700">
            “{toDelete.itemName}” reported by {toDelete.reportedBy?.name || 'a deleted user'}
          </p>
        )}
      </ConfirmModal>
    </div>
  );
}
