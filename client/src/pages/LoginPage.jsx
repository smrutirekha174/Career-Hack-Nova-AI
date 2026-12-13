import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Lock } from 'lucide-react';
import Button from '../components/ui/Button';
import { Input, PasswordInput } from '../components/ui/Field';
import { ErrorState } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-[22px] font-semibold">Welcome back</h1>
      <p className="mt-1 text-[13.5px] text-slate-600">Log in to continue your interview prep.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-[var(--radius-card)] border border-slate-200 bg-ink-850 p-5">
        {error && <ErrorState error={error} title="Login failed" />}
        <Input label="Email" type="email" icon={Mail} autoComplete="email" required maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        <PasswordInput label="Password" icon={Lock} autoComplete="current-password" required maxLength={128} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
      <p className="mt-5 text-center text-[13px] text-slate-500">
        New to CareerPilot?{' '}
        <Link to="/register" className="text-slate-800 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500">
          Create an account
        </Link>
      </p>
    </div>
  );
}
