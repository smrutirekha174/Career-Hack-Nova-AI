import { Link, Outlet } from 'react-router-dom';
import { FileSearch, Wand2, MessagesSquare, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import { IconTile } from '../components/ui/Card';

const POINTS = [
  { icon: FileSearch, tone: 'brand', title: 'Honest resume analysis', text: 'Section-by-section feedback grounded in your actual resume.' },
  { icon: Wand2, tone: 'sky', title: 'Job-specific tailoring', text: 'Match the job’s keywords without inventing a single fact.' },
  { icon: MessagesSquare, tone: 'green', title: 'Realistic mock interviews', text: 'Answer one question at a time and get coached on what you wrote.' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden border-r border-white/[0.06] bg-ink-950/60 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-[420px] w-[420px] rounded-full bg-brand-600/25 blur-[100px]" />
        <Link to="/" aria-label="Home" className="relative w-fit">
          <Logo />
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-[40px] font-semibold leading-[1.08] tracking-[-0.03em]">
            Land the interview.
            <br />
            <span className="text-gradient">Then ace it.</span>
          </h2>
          <ul className="mt-10 space-y-5">
            {POINTS.map(({ icon, tone, title, text }) => (
              <li key={title} className="flex gap-4">
                <IconTile icon={icon} tone={tone} size="lg" />
                <div>
                  <p className="font-medium text-slate-100">{title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Powered by Google Gemini · Files are processed in memory and never stored.
        </p>
      </div>
      <div className="relative flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl lg:hidden" />
        <div className="relative w-full max-w-[400px]">
          <Link to="/" aria-label="Home" className="mb-10 block w-fit lg:hidden">
            <Logo />
          </Link>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
