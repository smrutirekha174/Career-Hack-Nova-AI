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
      <h1 className="display text-[36px] leading-tight">Welcome back</h1>
      <p className="mt-2 text-[15px] text-slate-500">Log in to continue your interview prep.</p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        {error && <ErrorState error={error} title="Login failed" />}
        <Input label="Email" type="email" icon={Mail} autoComplete="email" required maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        <PasswordInput label="Password" icon={Lock} autoComplete="current-password" required maxLength={128} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
        <Button type="submit" variant="dark" size="lg" className="!mt-7 w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
      <p className="mt-8 border-t border-slate-200 pt-6 text-[13.5px] text-slate-500">
        New to CareerPilot?{' '}
        <Link to="/register" className="link">
          Create an account
        </Link>
      </p>
    </div>
  );
}
