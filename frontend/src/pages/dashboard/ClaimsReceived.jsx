import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Inbox, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { Badge, Button, Card, EmptyState, ListSkeleton, Tabs } from '../../components/ui';
import Avatar from '../../components/Avatar';
import ItemImage from '../../components/ItemImage';
import ConfirmModal from '../../components/ConfirmModal';
import { timeAgo } from '../../utils/helpers';

/** Applies the backend's approve/reject side-effects locally so the UI updates instantly. */
const applyDecision = (claims, target, action) =>
  claims.map((c) => {
    const sameReport = c.report?._id === target.report?._id;
    if (c._id === target._id) {
      return {
        ...c,
        status: action === 'approve' ? 'approved' : 'rejected',
        report: action === 'approve' ? { ...c.report, status: 'recovered' } : c.report,
      };
    }
    if (action === 'approve' && sameReport) {
      return { ...c, status: c.status === 'pending' ? 'rejected' : c.status, report: { ...c.report, status: 'recovered' } };
    }
    return c;
  });

export default function ClaimsReceived() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [pendingAction, setPendingAction] = useState(null); // { claim, action }
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/claims/received');
      setClaims(data.claims);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load received claims'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingCount = claims.filter((c) => c.status === 'pending').length;

  // Group claims under the report they belong to
  const groups = useMemo(() => {
    const visible = tab === 'pending' ? claims.filter((c) => c.status === 'pending') : claims;
    const map = new Map();
    visible.forEach((claim) => {
      const key = claim.report?._id || 'deleted';
      if (!map.has(key)) map.set(key, { report: claim.report, claims: [] });
      map.get(key).claims.push(claim);
    });
    return [...map.values()];
  }, [claims, tab]);

  const confirmAction = async () => {
    const { claim, action } = pendingAction;
    setProcessing(true);
    try {
      const { data } = await api.put(`/claims/${claim._id}/${action}`);
      setClaims((list) => applyDecision(list, claim, action));
      toast.success(data.message);
      setPendingAction(null);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, `Could not ${action} the claim`));
    } finally {
      setProcessing(false);
    }
  };

  const isApprove = pendingAction?.action === 'approve';

  return (
    <div className="space-y-6">
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'pending', label: 'Needs review', count: pendingCount },
          { value: 'all', label: 'All claims', count: claims.length },
        ]}
      />

      {loading ? (
        <Card>
          <ListSkeleton rows={4} />
        </Card>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={tab === 'pending' && claims.length ? CheckCircle2 : Inbox}
          title={tab === 'pending' && claims.length ? "You're all caught up!" : 'No claims received yet'}
          description={
            tab === 'pending' && claims.length
              ? 'Every claim on your reports has been reviewed.'
              : 'When someone claims one of your reported items, it will show up here for review.'
          }
        />
      ) : (
        <div className="space-y-6">
          {groups.map(({ report, claims: groupClaims }) => (
            <Card key={report?._id || 'deleted'} padding={false} className="overflow-hidden">
              <div className="flex flex-col gap-4 border-b border-primary-50 bg-brand-gradient-soft p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <ItemImage report={report} iconSize={24} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-primary-950">{report?.itemName || 'Deleted item'}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {report && <Badge variant={report.type} />}
                      {report && <Badge variant={report.status} />}
                    </div>
                  </div>
                </div>
                {report && (
                  <Button as={Link} to={`/items/${report._id}`} variant="secondary" size="sm" iconRight={ArrowRight}>
                    View item
                  </Button>
                )}
              </div>

              <ul className="divide-y divide-primary-50">
                {groupClaims.map((claim) => (
                  <li key={claim._id} className="p-5 transition-colors hover:bg-primary-50/30">
                    <div className="flex items-start gap-4">
                      <Avatar user={claim.claimant} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-primary-950">{claim.claimant?.name || 'Deleted user'}</p>
                            <p className="truncate text-xs font-medium text-slate-500">
                              {[claim.claimant?.department, claim.claimant?.studentId].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                          <Badge variant={claim.status} />
                        </div>
                        <p className="mt-3 rounded-xl bg-primary-50/70 p-3 text-sm font-medium text-slate-600">“{claim.message}”</p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-primary-400">{timeAgo(claim.createdAt)}</span>
                          {claim.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                icon={X}
                                onClick={() => setPendingAction({ claim, action: 'reject' })}
                                className="border-rose-200 text-rose-600 hover:border-rose-400 hover:bg-rose-50"
                              >
                                Reject
                              </Button>
                              <Button size="sm" icon={Check} onClick={() => setPendingAction({ claim, action: 'approve' })}>
                                Approve
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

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
            ? 'The item will be marked as recovered and any other pending claims on it will be rejected automatically.'
            : 'The claimant will be notified that their claim could not be verified.'
        }
      >
        {pendingAction && (
          <div className="flex items-center gap-3 rounded-xl bg-primary-50/70 p-4">
            <Avatar user={pendingAction.claim.claimant} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-primary-950">{pendingAction.claim.claimant?.name}</p>
              <p className="truncate text-xs font-medium text-slate-500">on “{pendingAction.claim.report?.itemName}”</p>
            </div>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
