import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Hand, Mail, MapPin, PartyPopper, Phone, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { Badge, Button, Card, EmptyState, ListSkeleton, Tabs } from '../../components/ui';
import ItemImage from '../../components/ItemImage';
import { formatDate, timeAgo } from '../../utils/helpers';

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [contacts, setContacts] = useState({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await api.get('/claims/my');
        if (cancelled) return;
        setClaims(data.claims);

        // Approved claims need the reporter's contact details for the handover;
        // the public report endpoint includes them.
        const approved = data.claims.filter((c) => c.status === 'approved' && c.report);
        const details = await Promise.all(
          approved.map((c) =>
            api
              .get(`/reports/${c.report._id}`)
              .then(({ data: d }) => [c.report._id, d.report.reportedBy])
              .catch(() => [c.report._id, null])
          )
        );
        if (!cancelled) setContacts(Object.fromEntries(details));
      } catch (error) {
        if (!cancelled) toast.error(getErrorMessage(error, 'Could not load your claims'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: claims.length,
      pending: claims.filter((c) => c.status === 'pending').length,
      approved: claims.filter((c) => c.status === 'approved').length,
      rejected: claims.filter((c) => c.status === 'rejected').length,
    }),
    [claims]
  );

  const visible = tab === 'all' ? claims : claims.filter((c) => c.status === tab);

  return (
    <div className="space-y-6">
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'pending', label: 'Pending', count: counts.pending },
          { value: 'approved', label: 'Approved', count: counts.approved },
          { value: 'rejected', label: 'Rejected', count: counts.rejected },
        ]}
      />

      {loading ? (
        <Card>
          <ListSkeleton rows={4} />
        </Card>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Hand}
          title={claims.length ? 'No claims in this tab' : "You haven't claimed any items yet"}
          description="Browse found items on campus and claim anything that belongs to you."
          action={
            <Button as={Link} to="/browse?type=found" icon={Search}>
              Browse found items
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {visible.map((claim) => (
            <ClaimCard key={claim._id} claim={claim} contact={contacts[claim.report?._id]} />
          ))}
        </div>
      )}
    </div>
  );
}

function ClaimCard({ claim, contact }) {
  const report = claim.report;
  // On a FOUND report I am the owner collecting it; on a LOST report I am the finder handing it over
  const iAmOwner = report?.type === 'found';

  return (
    <Card hover className="flex flex-col">
      <div className="flex items-start gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
          <ItemImage report={report} iconSize={28} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-primary-950">{report?.itemName || 'Deleted item'}</p>
              {report && (
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
                  <MapPin size={12} className="shrink-0 text-primary-400" /> {report.location}
                </p>
              )}
            </div>
            <Badge variant={claim.status} />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {report && <Badge variant={report.type} />}
            {report?.reportedBy?.name && (
              <span className="text-xs font-semibold text-slate-400">Reported by {report.reportedBy.name}</span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-primary-50/70 p-4 text-sm font-medium text-slate-600">“{claim.message}”</p>

      {claim.status === 'approved' && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-700">
            <PartyPopper size={16} /> {iAmOwner ? 'Collect your item!' : 'Please hand over the item'}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700/80">
            {iAmOwner
              ? `Your claim was approved. Contact ${contact?.name || report?.reportedBy?.name || 'the finder'} to arrange collection.`
              : `${contact?.name || report?.reportedBy?.name || 'The owner'} confirmed it's theirs. Get in touch to return it.`}
          </p>
          {contact && (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-emerald-800">
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Mail size={13} /> {contact.email}
                </a>
              )}
              {contact.phone && (
                <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Phone size={13} /> {contact.phone}
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {claim.status === 'rejected' && (
        <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-xs font-semibold text-rose-600">
          This claim was not approved{claim.reviewedBy?.name ? ` by ${claim.reviewedBy.name}` : ''}.
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-xs font-semibold text-primary-400">
          Claimed {timeAgo(claim.createdAt)} · {formatDate(claim.createdAt)}
        </span>
        {report && (
          <Link
            to={`/items/${report._id}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700"
          >
            View item <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </Card>
  );
}
