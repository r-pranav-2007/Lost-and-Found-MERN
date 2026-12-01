import { useEffect, useRef, useState } from 'react';
import { Building2, Calendar, Camera, CheckCircle2, FileText, Hand, Hash, Loader2, Mail, Phone, Save, User } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Badge, Button, Card, CardHeader, Input, Select, StatCard, StatCardSkeleton } from '../../components/ui';
import Avatar from '../../components/Avatar';
import { ALLOWED_IMAGE_TYPES, DEPARTMENTS, MAX_IMAGE_BYTES } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';

const PHONE_REGEX = /^[6-9]\d{9}$/;

const toForm = (user) => ({
  name: user?.name || '',
  department: user?.department || '',
  phone: user?.phone || '',
  studentId: user?.studentId || '',
});

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const fileRef = useRef(null);

  const [form, setForm] = useState(() => toForm(user));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    setForm(toForm(user));
  }, [user]);

  useEffect(() => {
    Promise.all([api.get('/reports/my'), api.get('/claims/my')])
      .then(([reports, claims]) => {
        const r = reports.data.reports;
        const c = claims.data.claims;
        setStats({
          reports: r.length,
          recovered: r.filter((x) => x.status === 'recovered').length + c.filter((x) => x.status === 'approved').length,
          claims: c.length,
        });
      })
      .catch(() => setStats({ reports: 0, recovered: 0, claims: 0 }));
  }, []);

  // Keep any department value the user already has, even if it isn't in the preset list
  const departmentOptions =
    form.department && !DEPARTMENTS.includes(form.department) ? [form.department, ...DEPARTMENTS] : DEPARTMENTS;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const handleAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return toast.error('Only JPG, PNG or WEBP images are allowed');
    if (file.size > MAX_IMAGE_BYTES) return toast.error('Image must be smaller than 5MB');

    setUploading(true);
    try {
      await updateProfile({ avatar: file });
      toast.success('Profile photo updated');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not upload photo'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name';
    if (form.phone && !PHONE_REGEX.test(form.phone.trim())) next.phone = 'Enter a valid 10-digit mobile number';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        department: form.department,
        phone: form.phone.trim(),
        studentId: form.studentId.trim(),
      });
      toast.success('Profile saved');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save profile'));
    } finally {
      setSaving(false);
    }
  };

  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(user));

  return (
    <div className="space-y-8">
      {/* Header card */}
      <Card padding={false} className="overflow-hidden">
        <div className="relative h-36 bg-brand-gradient sm:h-44">
          <div className="pointer-events-none absolute -left-10 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-10 h-56 w-56 rounded-full bg-primary-950/30 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:22px_22px]" />
        </div>
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">
            <div className="relative w-fit">
              <Avatar user={user} size="xl" className="!h-28 !w-28 text-4xl ring-4 sm:!h-32 sm:!w-32" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow ring-4 ring-white transition-transform hover:scale-110"
                aria-label="Change photo"
                title="Change photo"
              >
                {uploading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
              </button>
              <input ref={fileRef} type="file" accept={ALLOWED_IMAGE_TYPES.join(',')} className="hidden" onChange={handleAvatar} />
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="truncate text-2xl font-extrabold">{user?.name}</h2>
                <Badge variant={user?.role} />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Mail size={15} className="text-primary-400" /> {user?.email}
                </span>
                {user?.department && (
                  <span className="flex items-center gap-1.5">
                    <Building2 size={15} className="text-primary-400" /> {user.department}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar size={15} className="text-primary-400" /> Joined {formatDate(user?.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid gap-6 sm:grid-cols-3">
        {stats ? (
          <>
            <StatCard icon={FileText} label="Reports made" value={stats.reports} />
            <StatCard icon={CheckCircle2} label="Items recovered" value={stats.recovered} color="emerald" />
            <StatCard icon={Hand} label="Claims made" value={stats.claims} color="sky" />
          </>
        ) : (
          Array.from({ length: 3 }, (_, i) => <StatCardSkeleton key={i} />)
        )}
      </div>

      {/* Edit form */}
      <Card className="sm:p-8">
        <CardHeader title="Personal information" subtitle="This is shown to people when you report or claim items." />
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Input label="Full name" name="name" icon={User} value={form.name} onChange={handleChange} error={errors.name} required />
            <Input label="Email" icon={Mail} value={user?.email || ''} disabled hint="Email cannot be changed here" />
            <Select
              label="Department"
              name="department"
              icon={Building2}
              placeholder="Select your department"
              options={departmentOptions}
              value={form.department}
              onChange={handleChange}
            />
            <Input label="Student ID" name="studentId" icon={Hash} value={form.studentId} onChange={handleChange} />
            <Input
              label="Phone"
              name="phone"
              type="tel"
              icon={Phone}
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
              hint="Shared with people whose claims you approve"
            />
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-primary-50 pt-6 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setForm(toForm(user))} disabled={!dirty || saving}>
              Reset
            </Button>
            <Button type="submit" icon={Save} loading={saving} disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
