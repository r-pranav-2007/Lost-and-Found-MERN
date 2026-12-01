import { useEffect, useState } from 'react';
import { Calendar, ImagePlus, MapPin, Palette, Pencil, Save, Tag, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../api/axios';
import { Button, Input, Modal, Select } from './ui';
import { CATEGORIES } from '../utils/constants';
import { getImageUrl, localDateToISO, toInputDate } from '../utils/helpers';
import { ALLOWED_IMAGE_TYPES as ALLOWED_TYPES, MAX_IMAGE_BYTES } from '../utils/constants';

const toForm = (report) => ({
  type: report.type,
  itemName: report.itemName,
  category: report.category,
  description: report.description,
  color: report.color || '',
  location: report.location,
  date: report.date ? toInputDate(report.date) : '',
  identifyingDetails: report.identifyingDetails || '',
});

// Modal form used by the report owner (or an admin) to edit a report in place
export default function EditReportModal({ isOpen, onClose, report, onSaved }) {
  const [form, setForm] = useState(() => toForm(report));
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(getImageUrl(report.image));
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Reset the form each time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setForm(toForm(report));
    setImageFile(null);
    setPreview(getImageUrl(report.image));
    setRemoveImage(false);
    setErrors({});
  }, [isOpen, report]);

  // Release object URLs created for local previews
  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) return toast.error('Only JPG, PNG or WEBP images are allowed');
    if (file.size > MAX_IMAGE_BYTES) return toast.error('Image must be smaller than 5MB');
    setImageFile(file);
    setRemoveImage(false);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview('');
    setRemoveImage(true);
  };

  const validate = () => {
    const next = {};
    if (form.itemName.trim().length < 2) next.itemName = 'Item name is required';
    if (!form.category) next.category = 'Choose a category';
    if (form.description.trim().length < 10) next.description = 'Describe the item in at least 10 characters';
    if (!form.location.trim()) next.location = 'Location is required';
    if (!form.date) next.date = 'Date is required';
    else if (form.date > toInputDate(new Date())) next.date = 'Date cannot be in the future';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      // Local midnight as ISO, so "today" is never treated as a future UTC date by the API
      const normalized = key === 'date' ? localDateToISO(value) : value.trim();
      payload.append(key, normalized);
    });
    if (imageFile) payload.append('image', imageFile);
    if (removeImage && !imageFile) payload.append('removeImage', 'true');

    setSaving(true);
    try {
      const { data } = await api.put(`/reports/${report._id}`, payload);
      toast.success('Report updated');
      onSaved(data.report);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update the report'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? undefined : onClose}
      title="Edit report"
      description="Keep your report accurate so the matching engine can find the right items."
      icon={Pencil}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="edit-report-form" icon={Save} loading={saving}>
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-report-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Report type"
            name="type"
            options={[
              { value: 'lost', label: 'Lost item' },
              { value: 'found', label: 'Found item' },
            ]}
            value={form.type}
            onChange={handleChange}
          />
          <Select
            label="Category"
            name="category"
            icon={Tag}
            options={CATEGORIES}
            value={form.category}
            onChange={handleChange}
            error={errors.category}
          />
        </div>

        <Input label="Item name" name="itemName" value={form.itemName} onChange={handleChange} error={errors.itemName} required />

        <Input
          label="Description"
          name="description"
          multiline
          rows={3}
          value={form.description}
          onChange={handleChange}
          error={errors.description}
          required
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Colour" name="color" icon={Palette} value={form.color} onChange={handleChange} />
          <Input
            label="Location"
            name="location"
            icon={MapPin}
            value={form.location}
            onChange={handleChange}
            error={errors.location}
            required
          />
          <Input
            label="Date"
            name="date"
            type="date"
            icon={Calendar}
            max={toInputDate(new Date())}
            value={form.date}
            onChange={handleChange}
            error={errors.date}
            required
          />
        </div>

        <Input
          label="Identifying details"
          name="identifyingDetails"
          multiline
          rows={2}
          value={form.identifyingDetails}
          onChange={handleChange}
          hint="Unique marks that help verify the real owner"
        />

        <div>
          <span className="label">Photo</span>
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-primary-100 bg-primary-50">
              {preview ? (
                <img src={preview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-primary-300">
                  <ImagePlus size={24} />
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="btn-secondary btn-sm cursor-pointer">
                <ImagePlus size={14} /> {preview ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImage} />
              </label>
              {preview && (
                <Button variant="ghost" size="sm" icon={Trash2} onClick={clearImage} className="text-rose-600 hover:bg-rose-50">
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
