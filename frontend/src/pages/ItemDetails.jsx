import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Fingerprint,
  Hand,
  Inbox,
  LogIn,
  MapPin,
  PackageSearch,
  PartyPopper,
  Pencil,
  ScanSearch,
  Send,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Badge, Button, Card, EmptyState, Input, Loader, Modal } from '../components/ui';
import Avatar from '../components/Avatar';
import ItemImage from '../components/ItemImage';
import MatchScore, { scoreTone } from '../components/MatchScore';
import EditReportModal from '../components/EditReportModal';
import { CATEGORY_STYLES } from '../utils/constants';
import { cn, colorToCss, formatDate, timeAgo } from '../utils/helpers';

const MIN_CLAIM_LENGTH = 15;
const MIN_MATCH_SCORE = 40; // weaker matches are hidden on the details page

// Human-readable reasons from the match engine's score breakdown
const matchReasons = (breakdown = {}) =>
  [
    breakdown.category > 0 && 'Same category',
    breakdown.color > 0 && 'Similar colour',
    breakdown.location > 0 && 'Nearby location',
    breakdown.date > 0 && 'Close dates',
    breakdown.keywords > 0 && 'Similar description',
  ].filter(Boolean);

export default function ItemDetails() {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  const [claims, setClaims] = useState([]);
  const [myPendingClaim, setMyPendingClaim] = useState(null);
  const [processingClaimId, setProcessingClaimId] = useState(null);

  const [claimOpen, setClaimOpen] = useState(false);
  const [claimMessage, setClaimMessage] = useState('');
  const [claimError, setClaimError] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const ownerId = report?.reportedBy?._id;
  const isOwner = Boolean(user && ownerId && ownerId === user._id);
  const canManage = isOwner || isAdmin;
  useDocumentTitle(report?.itemName || 'Item details');

  // ---------- Data loading ----------
  const loadReport = useCallback(async () => {
    try {
      const { data } = await api.get(`/reports/${id}`);
      setReport(data.report);
      setNotFound(false);
    } catch (error) {
      if (error.response?.status === 404) setNotFound(true);
      else toast.error(getErrorMessage(error, 'Could not load this item'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadMatches = useCallback(async () => {
    setMatchesLoading(true);
    try {
      const { data } = await api.get(`/reports/${id}/matches`);
      setMatches(data.matches.filter((m) => m.score >= MIN_MATCH_SCORE));
    } catch {
      setMatches([]);
    } finally {
      setMatchesLoading(false);
    }
  }, [id]);

  // Owners see claims on their report; admins see them via the admin endpoint;
  // other users only need to know whether they already have a pending claim.
  const loadClaims = useCallback(async () => {
    if (!user || !report) return;
    try {
      if (canManage) {
        const endpoint = isOwner ? '/claims/received' : '/admin/claims';
        const { data } = await api.get(endpoint);
        setClaims(data.claims.filter((c) => c.report?._id === id));
      } else {
        const { data } = await api.get('/claims/my');
        setMyPendingClaim(data.claims.find((c) => c.report?._id === id && c.status === 'pending') || null);
      }
    } catch {
      setClaims([]);
    }
  }, [user, report, canManage, isOwner, id]);

  useEffect(() => {
    setLoading(true);
    setReport(null);
    setClaims([]);
    setMyPendingClaim(null);
    loadReport();
    loadMatches();
  }, [loadReport, loadMatches]);

  useEffect(() => {
    loadClaims();
    // Only reload claims when the viewer or the report identity/status changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, report?._id, report?.status, canManage]);

  // ---------- Actions ----------
  const submitClaim = async () => {
    if (claimMessage.trim().length < MIN_CLAIM_LENGTH) {
      setClaimError(`Please give at least ${MIN_CLAIM_LENGTH} characters of detail`);
      return;
    }
    setSubmittingClaim(true);
    try {
      const { data } = await api.post('/claims', { reportId: id, message: claimMessage.trim() });
      setMyPendingClaim(data.claim);
      setClaimOpen(false);
      setClaimMessage('');
      toast.success('Claim submitted! The reporter has been notified.');
      loadReport();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not submit your claim'));
    } finally {
      setSubmittingClaim(false);
    }
  };

  const reviewClaim = async (claimId, action) => {
    setProcessingClaimId(claimId);
    try {
      const { data } = await api.put(`/claims/${claimId}/${action}`);
      toast.success(data.message);
      await loadReport();
      await loadClaims();
    } catch (error) {
      toast.error(getErrorMessage(error, `Could not ${action} this claim`));
    } finally {
      setProcessingClaimId(null);
    }
  };

  const deleteReport = async () => {
    setDeleting(true);
    try {
      await api.delete(`/reports/${id}`);
      toast.success('Report deleted');
      navigate('/browse', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete this report'));
      setDeleting(false);
    }
  };

  // ---------- Render ----------
  if (loading) return <Loader label="Loading item..." className="min-h-[60vh]" />;

  if (notFound || !report) {
    return (
      <div className="page-container">
        <EmptyState
          icon={PackageSearch}
          title="Item not found"
          description="This report may have been removed or the link is incorrect."
          action={
            <Button as={Link} to="/browse" icon={ArrowLeft}>
              Back to Browse
            </Button>
          }
        />
      </div>
    );
  }

  const CategoryIcon = (CATEGORY_STYLES[report.category] || CATEGORY_STYLES.Others).icon;
  const isLost = report.type === 'lost';
  const isRecovered = report.status === 'recovered';
  const pendingClaims = claims.filter((c) => c.status === 'pending');

  return (
    <div className="page-container">
      <Link
        to="/browse"
        className="mb-6 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-primary-50 hover:text-primary-700"
      >
        <ArrowLeft size={16} /> Back to all items
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* ---------- Image ---------- */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card padding={false} className="overflow-hidden">
            <div className="relative aspect-square sm:aspect-[4/3] lg:aspect-square">
              <ItemImage report={report} iconSize={120} />
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge variant={report.type} className="shadow-sm" />
                <Badge variant={report.status} className="shadow-sm" />
              </div>
            </div>
          </Card>
        </div>

        {/* ---------- Details ---------- */}
        <div className="space-y-6 animate-slide-up">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" icon={CategoryIcon}>
                {report.category}
              </Badge>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{report.itemName}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-500">
              <Clock size={15} className="text-primary-400" /> Reported {timeAgo(report.createdAt)}
            </p>
            <p className="mt-5 whitespace-pre-line text-base font-medium leading-relaxed text-slate-600">
              {report.description}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoTile
              label="Colour"
              value={report.color || 'Not specified'}
              icon={
                <span
                  className="h-5 w-5 rounded-full ring-2 ring-white shadow-[0_0_0_1px_rgba(124,58,237,0.25)]"
                  style={{ background: report.color ? colorToCss(report.color) : '#EDE9FE' }}
                />
              }
            />
            <InfoTile label="Category" value={report.category} icon={<Tag size={18} className="text-primary-500" />} />
            <InfoTile
              label={isLost ? 'Last seen at' : 'Found at'}
              value={report.location}
              icon={<MapPin size={18} className="text-primary-500" />}
            />
            <InfoTile
              label={isLost ? 'Date lost' : 'Date found'}
              value={formatDate(report.date)}
              icon={<Calendar size={18} className="text-primary-500" />}
            />
          </div>

          {report.identifyingDetails && (
            <div className="flex gap-4 rounded-2xl border border-primary-200 bg-brand-gradient-soft p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary-600 shadow-soft">
                <Fingerprint size={20} />
              </span>
              <div>
                <p className="text-sm font-bold text-primary-950">Identifying details</p>
                <p className="mt-1 text-sm font-medium text-slate-600">{report.identifyingDetails}</p>
              </div>
            </div>
          )}

          {/* Reported by */}
          <Card className="flex items-center gap-4">
            <Avatar user={report.reportedBy} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-500">Reported by</p>
              <p className="mt-0.5 truncate text-base font-bold text-primary-950">
                {report.reportedBy?.name || 'Former member'}
                {isOwner && <span className="ml-2 text-xs font-semibold text-primary-500">(you)</span>}
              </p>
              <p className="truncate text-sm font-medium text-slate-500">
                {report.reportedBy?.department || 'Campus member'} · {timeAgo(report.createdAt)}
              </p>
            </div>
          </Card>

          {/* ---------- Action area ---------- */}
          {isRecovered && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-6 text-white shadow-[0_14px_34px_-12px_rgba(16,185,129,0.6)]">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/20 blur-2xl" />
              <div className="relative flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/40">
                  <PartyPopper size={28} />
                </span>
                <div>
                  <p className="text-lg font-extrabold">Successfully Recovered!</p>
                  <p className="text-sm font-medium text-white/85">
                    This item has been returned to its owner. Thank you for helping our campus community.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!isRecovered && !isAuthenticated && (
            <Card className="bg-brand-gradient-soft">
              <p className="font-bold text-primary-950">{isLost ? 'Have you found this item?' : 'Is this yours?'}</p>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Log in to {isLost ? 'let the owner know you found it' : 'claim this item with proof of ownership'}.
              </p>
              <Button as={Link} to="/login" state={{ from: location }} icon={LogIn} className="mt-4" fullWidth>
                Login to claim this item
              </Button>
            </Card>
          )}

          {!isRecovered && isAuthenticated && !canManage && (
            <Card>
              {myPendingClaim ? (
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <Clock size={20} />
                  </span>
                  <div>
                    <p className="font-bold text-primary-950">Your claim is pending review</p>
                    <p className="mt-1 text-sm font-medium text-slate-500">
                      Submitted {timeAgo(myPendingClaim.createdAt)}. You will be notified once the reporter responds.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <p className="font-bold text-primary-950">{isLost ? 'Found this item?' : 'Does this belong to you?'}</p>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    {isLost
                      ? 'Tell the owner where and when you found it, and how they can collect it.'
                      : 'Describe details only the real owner would know. The finder will review your claim.'}
                  </p>
                  <Button icon={isLost ? Hand : Sparkles} className="mt-4" fullWidth size="lg" onClick={() => setClaimOpen(true)}>
                    {isLost ? 'I found this' : 'This is mine — Claim it'}
                  </Button>
                </>
              )}
            </Card>
          )}

          {canManage && (
            <Card>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-primary-950">{isOwner ? 'Manage your report' : 'Admin controls'}</p>
                  <p className="mt-1 text-sm font-medium text-slate-500">Edit the details or remove this report.</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>
                    Edit
                  </Button>
                  <Button variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {canManage && (
            <Card>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold">Claims received</h3>
                  <p className="text-sm font-medium text-slate-500">
                    {pendingClaims.length
                      ? `${pendingClaims.length} awaiting your review`
                      : 'No claims awaiting review'}
                  </p>
                </div>
                <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-primary-100 px-3 text-sm font-extrabold text-primary-700">
                  {claims.length}
                </span>
              </div>

              {claims.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-primary-200 bg-primary-50/50 px-6 py-8 text-center">
                  <Inbox size={28} className="text-primary-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-500">No one has claimed this item yet.</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {claims.map((claim) => (
                    <li key={claim._id} className="rounded-xl border border-primary-100 p-4 transition-colors hover:border-primary-200">
                      <div className="flex items-start gap-3">
                        <Avatar user={claim.claimant} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-primary-950">{claim.claimant?.name}</p>
                              <p className="truncate text-xs font-medium text-slate-500">
                                {[claim.claimant?.department, claim.claimant?.email].filter(Boolean).join(' · ')}
                              </p>
                            </div>
                            <Badge variant={claim.status} />
                          </div>
                          <p className="mt-3 rounded-lg bg-primary-50/70 p-3 text-sm font-medium text-slate-600">
                            “{claim.message}”
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-semibold text-primary-400">{timeAgo(claim.createdAt)}</span>
                            {claim.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  icon={X}
                                  onClick={() => reviewClaim(claim._id, 'reject')}
                                  disabled={Boolean(processingClaimId)}
                                  loading={processingClaimId === claim._id}
                                  className="border-rose-200 text-rose-600 hover:border-rose-400 hover:bg-rose-50"
                                >
                                  Reject
                                </Button>
                                <Button
                                  size="sm"
                                  icon={Check}
                                  onClick={() => reviewClaim(claim._id, 'approve')}
                                  disabled={Boolean(processingClaimId)}
                                  loading={processingClaimId === claim._id}
                                >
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
              )}
            </Card>
          )}
        </div>
      </div>

      {/* ---------- Smart matches ---------- */}
      <section className="mt-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-gradient px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-glow">
              <Sparkles size={13} /> Smart Matches
            </span>
            <h2 className="section-title">Potential {isLost ? 'found' : 'lost'} matches</h2>
            <p className="section-subtitle">
              Scored by our matching engine on category, colour, location and date proximity.
            </p>
          </div>
        </div>

        {matchesLoading ? (
          <Loader label="Running smart match..." className="py-12" />
        ) : matches.length === 0 ? (
          <EmptyState
            icon={ScanSearch}
            title="No matches yet"
            description={`We'll keep looking. You will be notified when a similar ${isLost ? 'found' : 'lost'} item is reported.`}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((match) => (
              <MatchCard key={match.report._id} match={match} />
            ))}
          </div>
        )}
      </section>

      {/* ---------- Modals ---------- */}
      <Modal
        isOpen={claimOpen}
        onClose={submittingClaim ? undefined : () => setClaimOpen(false)}
        icon={isLost ? Hand : Sparkles}
        title={isLost ? 'I found this item' : 'Claim this item'}
        description={
          isLost
            ? 'Tell the owner where you found it and how they can collect it.'
            : 'Describe proof of ownership: contents, marks, stickers, serial numbers, etc.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setClaimOpen(false)} disabled={submittingClaim}>
              Cancel
            </Button>
            <Button icon={Send} onClick={submitClaim} loading={submittingClaim}>
              Submit claim
            </Button>
          </>
        }
      >
        <Input
          label={isLost ? 'Your message to the owner' : 'Proof of ownership'}
          multiline
          rows={5}
          autoFocus
          placeholder={
            isLost
              ? 'e.g. I found it near the 2nd floor reading tables at 4pm. I can hand it over at the library desk.'
              : 'e.g. It has a metro card in the front slot and my initials "A.S." embossed inside.'
          }
          value={claimMessage}
          onChange={(e) => {
            setClaimMessage(e.target.value);
            if (claimError) setClaimError('');
          }}
          error={claimError}
          hint={`${claimMessage.trim().length}/${MIN_CLAIM_LENGTH} characters minimum`}
          maxLength={1000}
        />
      </Modal>

      <Modal
        isOpen={deleteOpen}
        onClose={deleting ? undefined : () => setDeleteOpen(false)}
        icon={AlertTriangle}
        title="Delete this report?"
        description="This permanently removes the report along with its claims and notifications."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" icon={Trash2} onClick={deleteReport} loading={deleting}>
              Delete report
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-4 rounded-xl border border-rose-100 bg-rose-50/60 p-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
            <ItemImage report={report} iconSize={24} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-primary-950">{report.itemName}</p>
            <p className="truncate text-sm font-medium text-slate-500">{report.location}</p>
          </div>
        </div>
      </Modal>

      {canManage && (
        <EditReportModal
          isOpen={editOpen}
          onClose={() => setEditOpen(false)}
          report={report}
          onSaved={() => {
            loadReport();
            loadMatches();
          }}
        />
      )}
    </div>
  );
}

function InfoTile({ label, value, icon }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-white p-4 shadow-soft">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="truncate text-sm font-bold capitalize text-primary-950">{value}</p>
      </div>
    </div>
  );
}

function MatchCard({ match }) {
  const { report, score, breakdown } = match;
  const tone = scoreTone(score);
  const reasons = matchReasons(breakdown);

  return (
    <Link
      to={`/items/${report._id}`}
      className="group flex gap-4 rounded-2xl border border-surface-border bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-card-hover"
    >
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-110">
          <ItemImage report={report} iconSize={32} />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Badge variant={report.type} />
            <p className="mt-2 truncate font-bold text-primary-950 transition-colors group-hover:text-primary-700">
              {report.itemName}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
              <MapPin size={12} className="shrink-0 text-primary-400" /> {report.location}
            </p>
          </div>
          <MatchScore score={score} size={58} stroke={5} />
        </div>
        <p className={cn('mt-2 text-xs font-extrabold', tone.text)}>{tone.label}</p>
        <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-500">
          {reasons.length ? reasons.join(' · ') : 'Partial similarity'}
        </p>
      </div>
    </Link>
  );
}
