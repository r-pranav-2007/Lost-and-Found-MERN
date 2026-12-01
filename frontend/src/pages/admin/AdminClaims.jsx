import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, CircleDot, Eye, Hand, Search, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { Badge, Card, EmptyState, Input, Select, TableSkeleton } from '../../components/ui';
import Avatar from '../../components/Avatar';
import ItemImage from '../../components/ItemImage';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { timeAgo } from '../../utils/helpers';

const PAGE_SIZE = 10;

export default function AdminClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/claims', { params: { status: status || undefined } });
      setClaims(data.claims);
      setPage(1);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load claims'));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return claims;
    return claims.filter((c) =>
      [c.claimant?.name, c.claimant?.email, c.report?.itemName, c.message].some((v) => v?.toLowerCase().includes(q))
    );
  }, [claims, search]);

  useEffect(() => setPage(1), [search]);

  const pages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const confirmAction = async () => {
    const { claim, action } = pendingAction;
    setProcessing(true);
    try {
      const { data } = await api.put(`/claims/${claim._id}/${action}`);
      toast.success(data.message);
      setPendingAction(null);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, `Could not ${action} claim`));
    } finally {
      setProcessing(false);
    }
  };

  const isApprove = pendingAction?.action === 'approve';

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <Input
            icon={Search}
            placeholder="Search claimant, item or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search claims"
          />
          <Select
            icon={CircleDot}
            aria-label="Status"
            placeholder="Any status"
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </Card>

      <Card padding={false} className="overflow-hidden">
        <div className="border-b border-primary-50 px-6 py-4">
          <p className="text-sm font-bold text-primary-950">
            {loading ? 'Loading…' : `${filtered.length} claim${filtered.length === 1 ? '' : 's'}`}
          </p>
        </div>
        {loading ? (
          <TableSkeleton rows={8} columns={6} />
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Hand} title="No claims found" description="Try another status or search term." />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[960px]">
              <thead>
                <tr>
                  <th>Claimant</th>
                  <th>Item</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((claim) => (
                  <tr key={claim._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar user={claim.claimant} size="sm" />
                        <div className="min-w-0">
                          <p className="max-w-[150px] truncate font-bold text-primary-950">{claim.claimant?.name || 'Deleted user'}</p>
                          <p className="max-w-[150px] truncate text-xs text-slate-400">{claim.claimant?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                          <ItemImage report={claim.report} iconSize={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[170px] truncate font-semibold text-slate-700">{claim.report?.itemName || 'Deleted item'}</p>
                          {claim.report && <Badge variant={claim.report.type} className="mt-1" />}
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="max-w-[240px] truncate" title={claim.message}>
                        {claim.message}
                      </p>
                    </td>
                    <td>
                      <Badge variant={claim.status} />
                    </td>
                    <td className="text-xs">{timeAgo(claim.createdAt)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {claim.report && (
                          <Link to={`/items/${claim.report._id}`} className="icon-btn" title="View item" aria-label="View item">
                            <Eye size={17} />
                          </Link>
                        )}
                        {claim.status === 'pending' && claim.report && (
                          <>
                            <button
                              type="button"
                              onClick={() => setPendingAction({ claim, action: 'approve' })}
                              className="icon-btn-success"
                              title="Approve"
                              aria-label="Approve"
                            >
                              <Check size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingAction({ claim, action: 'reject' })}
                              className="icon-btn-danger"
                              title="Reject"
                              aria-label="Reject"
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}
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
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={confirmAction}
        loading={processing}
        icon={isApprove ? CheckCircle2 : X}
        variant={isApprove ? 'primary' : 'danger'}
        confirmIcon={isApprove ? Check : X}
        confirmLabel={isApprove ? 'Approve claim' : 'Reject claim'}
        title={isApprove ? 'Approve this claim?' : 'Reject this claim?'}
        description={
          isApprove
            ? 'The item will be marked as recovered and other pending claims on it will be rejected.'
            : 'The claimant will be notified that the claim was rejected.'
        }
      >
        {pendingAction && (
          <div className="rounded-xl bg-primary-50/70 p-4 text-sm">
            <p className="font-bold text-primary-950">
              {pendingAction.claim.claimant?.name} → {pendingAction.claim.report?.itemName}
            </p>
            <p className="mt-1 font-medium text-slate-600">“{pendingAction.claim.message}”</p>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
