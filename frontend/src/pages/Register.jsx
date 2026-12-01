import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Hash, Mail, Phone, User, UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import AuthLayout from '../components/auth/AuthLayout';
import PasswordInput from '../components/auth/PasswordInput';
import { Button, Input, Select } from '../components/ui';
import { DEPARTMENTS } from '../utils/constants';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;

const INITIAL = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  department: '',
  studentId: '',
  phone: '',
};

const validate = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter your full name';
  if (!form.email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'Enter a valid email address';
  if (form.password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match';
  if (!form.department) errors.department = 'Select your department';
  if (!form.studentId.trim()) errors.studentId = 'Student ID is required';
  if (form.phone && !PHONE_REGEX.test(form.phone.trim())) errors.phone = 'Enter a valid 10-digit mobile number';
  return errors;
};

export default function Register() {
  useDocumentTitle('Create account');
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : '/dashboard';

  if (!authLoading && isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error('Please fix the highlighted fields');
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = form;
      const user = await register({
        ...payload,
        name: payload.name.trim(),
        email: payload.email.trim(),
        studentId: payload.studentId.trim(),
        phone: payload.phone.trim(),
      });
      toast.success(`Welcome to FindIt, ${user.name.split(' ')[0]}! 🎉`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute. Start reporting and recovering items today."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-bold text-primary-600 hover:text-primary-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          label="Full name"
          name="name"
          icon={User}
          placeholder="e.g. Aarav Sharma"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          required
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@college.edu"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordInput
            label="Password"
            name="password"
            placeholder="Min. 6 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            placeholder="Repeat password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
          />
        </div>

        <Select
          label="Department"
          name="department"
          icon={Building2}
          placeholder="Select your department"
          options={DEPARTMENTS}
          value={form.department}
          onChange={handleChange}
          error={errors.department}
          required
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Student ID"
            name="studentId"
            icon={Hash}
            placeholder="e.g. CSE2023041"
            value={form.studentId}
            onChange={handleChange}
            error={errors.studentId}
            required
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            icon={Phone}
            placeholder="10-digit mobile"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            hint="Optional, helps owners reach you"
          />
        </div>

        <Button type="submit" size="lg" fullWidth loading={submitting} icon={UserPlus}>
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
