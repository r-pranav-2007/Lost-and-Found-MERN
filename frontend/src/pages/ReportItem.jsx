import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Fingerprint,
  Lightbulb,
  MapPin,
  Package,
  PackageCheck,
  PackageSearch,
  Palette,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input, Loader } from '../components/ui';
import ImageDropzone from '../components/ImageDropzone';
import { CATEGORIES, CATEGORY_STYLES, COLOR_SWATCHES, LOCATIONS } from '../utils/constants';
import { cn, getImageUrl, localDateToISO, toInputDate } from '../utils/helpers';

const EMPTY_FORM = {
  type: 'lost',
  itemName: '',
  category: '',
  color: '',
  location: '',
  date: toInputDate(),
  description: '',
  identifyingDetails: '',
};

const validate = (form) => {
  const errors = {};
  if (form.itemName.trim().length < 2) errors.itemName = 'Give the item a name (e.g. "Black Leather Wallet")';
  if (!form.category) errors.category = 'Choose a category';
  if (!form.location.trim()) errors.location = 'Location is required';
  if (!form.date) errors.date = 'Date is required';
  else if (form.date > toInputDate()) errors.date = 'Date cannot be in the future';
  if (form.description.trim().length < 10) errors.description = 'Describe the item in at least 10 characters';
  return errors;
};

export default function ReportItem() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [searchParams] = useSearchParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const [form, setForm] = useState({ ...EMPTY_FORM, type: initialType });
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingReport, setLoadingReport] = useState(isEdit);

  // Follow ?type= changes (e.g. hero CTA links) while creating
  useEffect(() => {
    if (!isEdit) setForm((f) => ({ ...f, type: initialType }));
  }, [initialType, isEdit]);

  // Edit mode: load and prefill
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    api
      .get(`/reports/${id}`)
      .then(({ data }) => {
        if (cancelled) return;
        const r = data.report;
        if (!isAdmin && r.reportedBy?._id !== user?._id) {
          toast.error('You can only edit your own reports');
          navigate(`/items/${id}`, { replace: true });
          return;
        }
        setForm({
          type: r.type,
          itemName: r.itemName,
          category: r.category,
          color: r.color || '',
          location: r.location,
          date: toInputDate(r.date),
          description: r.description,
          identifyingDetails: r.identifyingDetails || '',
        });
        setPreview(getImageUrl(r.image));
      })
      .catch((error) => {
        toast.error(getErrorMessage(error, 'Report not found'));
        navigate('/dashboard/reports', { replace: true });
      })
      .finally(() => !cancelled && setLoadingReport(false));
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, isAdmin, user?._id, navigate]);

  // Free blob URLs for local previews
  useEffect(
    () => () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const handleChange = (event) => setField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error('Please fix the highlighted fields');
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, key === 'date' ? localDateToISO(value) : value.trim());
    });
    if (imageFile) payload.append('image', imageFile);
    if (isEdit && removeImage && !imageFile) payload.append('removeImage', 'true');

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/reports/${id}`, payload);
        toast.success('Report updated successfully');
        navigate(`/items/${id}`);
      } else {
        const { data } = await api.post('/reports', payload);
        toast.success('Your report is live! 🎉');
        if (data.matchCount > 0) {
          toast.info(
            `We found ${data.matchCount} possible match${data.matchCount > 1 ? 'es' : ''} for your item! ✨`,
            { autoClose: 6000 }
          );
        }
        navigate(`/items/${data.report._id}`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save the report'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingReport) return <Loader label="Loading report..." className="min-h-[60vh]" />;

  const isLost = form.type === 'lost';

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Type toggle */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <TypeOption
          active={isLost}
          onClick={() => setField('type', 'lost')}
          icon={PackageSearch}
          title="I Lost Something"
          text="Report an item you lost on campus"
          tone="rose"
        />
        <TypeOption
          active={!isLost}
          onClick={() => setField('type', 'found')}
          icon={PackageCheck}
          title="I Found Something"
          text="Help return an item to its owner"
          tone="emerald"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main form */}
        <Card className="lg:col-span-2 sm:p-8">
          <h2 className="text-xl font-bold">{isEdit ? 'Update item details' : 'Item details'}</h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            The more precise you are, the better our smart matching works.
          </p>

          <div className="mt-8 space-y-6">
            <Input
              label="Item name"
              name="itemName"
              icon={Package}
              placeholder={isLost ? 'e.g. Black Leather Wallet' : 'e.g. Blue Backpack'}
              value={form.itemName}
              onChange={handleChange}
              error={errors.itemName}
              maxLength={100}
              required
            />

            {/* Category tiles */}
            <div>
              <span className="label">
                Category<span className="ml-0.5 text-accent-500">*</span>
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {CATEGORIES.map((category) => {
                  const { icon: Icon, gradient } = CATEGORY_STYLES[category];
                  const active = form.category === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setField('category', category)}
                      aria-pressed={active}
                      className={cn(
                        'group flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all duration-200',
                        active
                          ? 'border-primary-500 bg-primary-50 shadow-glow'
                          : 'border-primary-100 bg-white hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-soft'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform group-hover:scale-110',
                          gradient
                        )}
                      >
                        <Icon size={20} />
                      </span>
                      <span className={cn('text-xs font-bold', active ? 'text-primary-700' : 'text-slate-600')}>
                        {category}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.category && <p className="field-error">{errors.category}</p>}
            </div>

            {/* Colour */}
            <div>
              <Input
                label="Colour"
                name="color"
                icon={Palette}
                placeholder="e.g. Navy Blue"
                value={form.color}
                onChange={handleChange}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {COLOR_SWATCHES.map((swatch) => {
                  const active = form.color.toLowerCase() === swatch.name.toLowerCase();
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setField('color', swatch.name)}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-all',
                        active
                          ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-soft'
                          : 'border-primary-100 bg-white text-slate-600 hover:border-primary-300'
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full ring-1 ring-slate-300"
                        style={{ background: swatch.hex }}
                      />
                      {swatch.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location + date */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <Input
                  label={isLost ? 'Last seen location' : 'Found location'}
                  name="location"
                  icon={MapPin}
                  placeholder="e.g. Central Library, 2nd floor"
                  value={form.location}
                  onChange={handleChange}
                  error={errors.location}
                  required
                />
              </div>
              <Input
                label={isLost ? 'Date lost' : 'Date found'}
                name="date"
                type="date"
                icon={Calendar}
                max={toInputDate()}
                value={form.date}
                onChange={handleChange}
                error={errors.date}
                required
              />
            </div>
            <div className="-mt-3 flex flex-wrap gap-2">
              {LOCATIONS.map((place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setField('location', place)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                    form.location === place
                      ? 'bg-brand-gradient text-white shadow-soft'
                      : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
                  )}
                >
                  <MapPin size={11} /> {place}
                </button>
              ))}
            </div>

            <Input
              label="Description"
              name="description"
              multiline
              rows={4}
              placeholder={
                isLost
                  ? 'What does it look like? What was inside? When did you last have it?'
                  : 'Describe the item and the circumstances in which you found it.'
              }
              value={form.description}
              onChange={handleChange}
              error={errors.description}
              hint={`${form.description.length}/1000`}
              maxLength={1000}
              required
            />

            <Input
              label="Identifying details"
              name="identifyingDetails"
              icon={Fingerprint}
              multiline
              rows={2}
              placeholder={
                isLost
                  ? 'Unique marks: initials, stickers, scratches, serial number...'
                  : 'What should the owner describe to prove it is theirs?'
              }
              value={form.identifyingDetails}
              onChange={handleChange}
              hint="Helps verify the real owner during the claim process"
            />
          </div>
        </Card>

        {/* Side column */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h3 className="text-base font-bold">Photo</h3>
            <p className="mb-4 mt-1 text-sm font-medium text-slate-500">Optional, but photos speed up recovery.</p>
            <ImageDropzone
              preview={preview}
              onSelect={(file) => {
                setImageFile(file);
                setRemoveImage(false);
                setPreview(URL.createObjectURL(file));
              }}
              onRemove={() => {
                setImageFile(null);
                setPreview('');
                setRemoveImage(true);
              }}
            />
          </Card>

          <Card className="bg-brand-gradient-soft">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
                <Sparkles size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-primary-950">Smart matching is on</p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">
                  We compare category, colour, location and date against every open{' '}
                  {isLost ? 'found' : 'lost'} report and alert the owner instantly.
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t border-primary-200/60 pt-4">
              {['Pick the exact category', 'Use a common colour name', 'Choose a known campus location'].map((tip) => (
                <li key={tip} className="flex items-center gap-2 text-xs font-semibold text-primary-800">
                  <CheckCircle2 size={14} className="shrink-0 text-primary-500" /> {tip}
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-3">
            <Button type="submit" size="lg" fullWidth loading={submitting} icon={isEdit ? Save : Send}>
              {submitting ? 'Saving...' : isEdit ? 'Save changes' : `Submit ${isLost ? 'lost' : 'found'} report`}
            </Button>
            <Button
              as={Link}
              to={isEdit ? `/items/${id}` : '/dashboard'}
              variant="ghost"
              fullWidth
              icon={ArrowLeft}
            >
              Cancel
            </Button>
          </div>

          <p className="flex items-start gap-2 text-xs font-medium text-slate-400">
            <Lightbulb size={14} className="mt-0.5 shrink-0" />
            Never share sensitive info (card numbers, passwords) in public descriptions.
          </p>
        </div>
      </div>
    </form>
  );
}

function TypeOption({ active, onClick, icon: Icon, title, text, tone }) {
  const styles = {
    rose: {
      active: 'border-rose-400 bg-rose-50 shadow-[0_12px_30px_-12px_rgba(244,63,94,0.5)]',
      icon: 'bg-gradient-to-br from-rose-500 to-pink-500',
      title: 'text-rose-600',
    },
    emerald: {
      active: 'border-emerald-400 bg-emerald-50 shadow-[0_12px_30px_-12px_rgba(16,185,129,0.5)]',
      icon: 'bg-gradient-to-br from-emerald-500 to-teal-500',
      title: 'text-emerald-600',
    },
  }[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition-all duration-300',
        active ? styles.active : 'border-primary-100 bg-white hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-soft'
      )}
    >
      <span
        className={cn(
          'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white transition-all',
          active ? styles.icon : 'bg-primary-100 text-primary-400'
        )}
      >
        <Icon size={26} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-lg font-extrabold', active ? styles.title : 'text-primary-950')}>{title}</span>
        <span className="block text-sm font-medium text-slate-500">{text}</span>
      </span>
      <span
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all',
          active ? 'border-transparent bg-white' : 'border-primary-200'
        )}
      >
        {active && <span className={cn('h-3 w-3 rounded-full', styles.icon)} />}
      </span>
    </button>
  );
}
