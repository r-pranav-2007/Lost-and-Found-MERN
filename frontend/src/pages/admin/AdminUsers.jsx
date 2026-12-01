import { useEffect, useMemo, useState } from 'react';
import { Search, Shield, Trash2, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Badge, Card, EmptyState, Input, Select, TableSkeleton } from '../../components/ui';
import Avatar from '../../components/Avatar';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { formatDate } from '../../utils/helpers';

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get('/admin/users')
      .then(({ data }) => setUsers(data.users))
      .catch((error) => toast.error(getErrorMessage(error, 'Could not load users')))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        (!role || u.role === role) &&
        (!q || [u.name, u.email, u.department, u.studentId].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [users, search, role]);

  useEffect(() => setPage(1), [search, role]);

  const pages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const { data } = await api.delete(`/admin/users/${toDelete._id}`);
      setUsers((list) => list.filter((u) => u._id !== toDelete._id));
      toast.success(data.message);
      setToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete user'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <Input
            icon={Search}
            placeholder="Search name, email, department or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
          <Select
            icon={Shield}
            aria-label="Role"
            placeholder="All roles"
            options={[
              { value: 'student', label: 'Students' },
              { value: 'admin', label: 'Admins' },
            ]}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
      </Card>

      <Card padding={false} className="overflow-hidden">
        <div className="border-b border-primary-50 px-6 py-4">
          <p className="text-sm font-bold text-primary-950">
            {loading ? 'Loading…' : `${filtered.length} user${filtered.length === 1 ? '' : 's'}`}
          </p>
        </div>
        {loading ? (
          <TableSkeleton rows={8} columns={6} />
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Users} title="No users found" description="Try a different search or role filter." />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[900px]">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Department</th>
                  <th>Student ID</th>
                  <th>Role</th>
                  <th>Reports</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((u) => {
                  const isSelf = u._id === me?._id;
                  const protectedUser = isSelf || u.role === 'admin';
                  return (
                    <tr key={u._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size="md" />
                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate font-bold text-primary-950">
                              {u.name}
                              {isSelf && <span className="ml-1.5 text-xs font-semibold text-primary-500">(you)</span>}
                            </p>
                            <p className="max-w-[200px] truncate text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="block max-w-[200px] truncate">{u.department || '—'}</span>
                      </td>
                      <td>{u.studentId || '—'}</td>
                      <td>
                        <Badge variant={u.role} />
                      </td>
                      <td>
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-primary-50 px-2 text-xs font-extrabold text-primary-700">
                          {u.reportCount ?? 0}
                        </span>
                      </td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setToDelete(u)}
                            disabled={protectedUser}
                            className="icon-btn-danger"
                            title={protectedUser ? (isSelf ? 'You cannot delete yourself' : 'Admins cannot be deleted') : 'Delete user'}
                            aria-label="Delete user"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
        title="Delete this user?"
        description="This also removes all of their reports, claims and notifications. This cannot be undone."
        confirmLabel="Delete user"
        confirmIcon={Trash2}
      >
        {toDelete && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50/60 p-4">
            <Avatar user={toDelete} size="md" />
            <div className="min-w-0">
              <p className="truncate font-bold text-primary-950">{toDelete.name}</p>
              <p className="truncate text-sm font-medium text-slate-500">
                {toDelete.email} · {toDelete.reportCount ?? 0} reports
              </p>
            </div>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
