import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Mail, Lock, User } from 'lucide-react';
import Button from '../components/ui/Button';
import { Input, PasswordInput } from '../components/ui/Field';
import { ErrorState } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const RULES = [
  { test: (p) => p.length >= 8, label: '8+ characters' },
  { test: (p) => /[A-Za-z]/.test(p), label: 'A letter' },
  { test: (p) => /\d/.test(p), label: 'A number' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [touched, setTouched] = useState(false);

  const passed = RULES.filter((r) => r.test(form.password)).length;
  const fieldErrors = {
    name:
      form.name.trim().length < 2
        ? 'Enter your name (2+ characters)'
        : !/^[\p{L}\p{M} .'-]+$/u.test(form.name.trim())
          ? 'Use letters, spaces, apostrophes or hyphens only'
          : null,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? 'Enter a valid email address' : null,
    password: passed === RULES.length ? null : 'Password does not meet the requirements',
    confirm: form.confirm !== form.password ? 'Passwords do not match' : null,
  };
  const valid = Object.values(fieldErrors).every((v) => !v);

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setError(null);
    setLoading(true);
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password);
      toast.success(`Account created — welcome, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const show = (k) => (touched ? fieldErrors[k] : null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <h1 className="text-[22px] font-semibold">Create your account</h1>
      <p className="mt-1 text-[13.5px] text-slate-600">Get your first resume report in about a minute.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-[var(--radius-card)] border border-slate-200 bg-ink-850 p-5" noValidate>
        {error && <ErrorState error={error} title="Could not create account" />}
        <Input label="Full name" icon={User} autoComplete="name" required maxLength={60} value={form.name} error={show('name')} onChange={set('name')} placeholder="Priya Sharma" />
        <Input label="Email" type="email" icon={Mail} autoComplete="email" required maxLength={254} value={form.email} error={show('email')} onChange={set('email')} placeholder="you@example.com" />
        <div>
          <PasswordInput label="Password" icon={Lock} autoComplete="new-password" required maxLength={128} value={form.password} error={show('password')} onChange={set('password')} placeholder="Create a password" />
          <div className="mt-2.5 flex gap-1" aria-hidden>
            {RULES.map((r, i) => (
              <span key={r.label} className={`h-0.5 flex-1 rounded-full transition-colors ${i < passed ? (passed === 3 ? 'bg-emerald-500' : 'bg-slate-500') : 'bg-slate-200'}`} />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {RULES.map((r) => {
              const ok = r.test(form.password);
              return (
                <li key={r.label} className={`flex items-center gap-1 transition-colors ${ok ? 'text-emerald-600' : 'text-slate-500'}`}>
                  <Check className="h-3 w-3" aria-hidden /> {r.label}
                </li>
              );
            })}
          </ul>
        </div>
        <PasswordInput label="Confirm password" icon={Lock} autoComplete="new-password" required maxLength={128} value={form.confirm} error={show('confirm')} onChange={set('confirm')} placeholder="Repeat your password" />
        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-5 text-center text-[13px] text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="text-slate-800 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500">
          Log in
        </Link>
      </p>
    </div>
  );
}
