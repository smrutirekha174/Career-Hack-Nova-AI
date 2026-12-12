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
    <div className="animate-slide-up">
      <h1 className="text-[28px] font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-[15px] text-slate-400">Log in to continue your interview prep.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {error && <ErrorState error={error} title="Login failed" />}
        <Input label="Email" type="email" icon={Mail} autoComplete="email" required maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        <PasswordInput label="Password" icon={Lock} autoComplete="current-password" required maxLength={128} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
        <Button type="submit" size="lg" className="mt-2 w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
      <div className="my-7 flex items-center gap-3 text-xs text-slate-600">
        <span className="h-px flex-1 bg-white/[0.07]" /> New to CareerPilot? <span className="h-px flex-1 bg-white/[0.07]" />
      </div>
      <Link to="/register" className="flex h-11 w-full items-center justify-center rounded-[11px] border border-white/[0.1] bg-white/[0.03] text-sm font-medium text-slate-200 transition hover:border-white/[0.18] hover:bg-white/[0.06]">
        Create a free account
      </Link>
    </div>
  );
}
