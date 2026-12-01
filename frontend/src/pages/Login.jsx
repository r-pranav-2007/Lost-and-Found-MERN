import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Mail, ShieldCheck, User } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import AuthLayout from '../components/auth/AuthLayout';
import PasswordInput from '../components/auth/PasswordInput';
import { Button, Input } from '../components/ui';

const DEMO_ACCOUNTS = [
  { label: 'Admin', icon: ShieldCheck, email: 'admin@findit.com', password: 'admin123' },
  { label: 'Student', icon: User, email: 'aarav@findit.com', password: '123456' },
];

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  useDocumentTitle('Log in');
  const { login, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Return to the page that required login; otherwise admins land on /admin, students on /dashboard
  const from = location.state?.from;
  const redirectFor = (admin) => (from ? `${from.pathname}${from.search || ''}` : admin ? '/admin' : '/dashboard');

  if (!authLoading && isAuthenticated) return <Navigate to={redirectFor(isAdmin)} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      const admin = user.role === 'admin';
      toast.success(`Welcome back, ${admin ? user.name : user.name.split(' ')[0]}!`);
      navigate(redirectFor(admin), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
  };

  return (
    <AuthLayout
      title="Welcome back 👋"
      subtitle="Log in to report items, track claims and get match alerts."
      footer={
        <>
          New to FindIt?{' '}
          <Link to="/register" state={location.state} className="font-bold text-primary-600 hover:text-primary-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
        />
        <PasswordInput
          label="Password"
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" size="lg" fullWidth loading={submitting} icon={LogIn}>
          {submitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border border-dashed border-primary-200 bg-primary-50/60 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary-700">Demo accounts</p>
        <p className="mt-1 text-xs font-medium text-slate-500">Click to fill the form instantly.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account)}
              className="group flex items-center gap-3 rounded-xl border border-primary-100 bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-soft"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                <account.icon size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-primary-950">{account.label}</span>
                <span className="block truncate text-xs font-medium text-slate-500">{account.email}</span>
                <span className="block text-[11px] font-semibold text-primary-500">pw: {account.password}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
