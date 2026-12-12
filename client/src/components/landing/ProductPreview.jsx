import { FileSearch, Wand2, MessagesSquare, LayoutDashboard, CheckCircle2, AlertCircle } from 'lucide-react';

const BARS = [
  ['ATS compatibility', 84, '#34d399'],
  ['Experience', 68, '#9b87ff'],
  ['Skills', 74, '#9b87ff'],
  ['Formatting', 52, '#f2b84b'],
];

/**
 * Decorative, illustrative product preview for the landing page.
 * It is clearly labelled as an example and is not presented as a user's real data.
 */
export default function ProductPreview() {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto w-full max-w-5xl" aria-hidden>
      <div className="absolute -inset-x-10 -top-10 bottom-0 rounded-[40px] bg-brand-500/20 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-ink-850/90 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)] ring-1 ring-inset ring-white/[0.03]">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="ml-3 rounded-md bg-white/[0.04] px-3 py-0.5 text-[11px] text-slate-500">careerpilot.app/analyzer</span>
          <span className="ml-auto rounded-md bg-brand-500/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-brand-300">Example report</span>
        </div>
        <div className="grid grid-cols-12">
          {/* mini sidebar */}
          <div className="col-span-3 hidden border-r border-white/[0.06] p-3 md:block">
            {[
              [LayoutDashboard, 'Dashboard'],
              [FileSearch, 'Resume Analyzer', true],
              [Wand2, 'Resume Tailor'],
              [MessagesSquare, 'Mock Interview'],
            ].map(([Icon, label, active]) => (
              <div key={label} className={`mb-1 flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] ${active ? 'bg-white/[0.06] text-white' : 'text-slate-500'}`}>
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-brand-300' : ''}`} /> {label}
              </div>
            ))}
          </div>
          {/* content */}
          <div className="col-span-12 grid gap-3 p-4 sm:grid-cols-5 md:col-span-9">
            <div className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-2 sm:flex-col sm:justify-center">
              <div className="relative grid h-[112px] w-[112px] shrink-0 place-items-center">
                <svg width="112" height="112" className="absolute inset-0 -rotate-90">
                  <defs>
                    <linearGradient id="pp" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#9b87ff" />
                      <stop offset="1" stopColor="#7cb4ff" />
                    </linearGradient>
                  </defs>
                  <circle cx="56" cy="56" r={r} stroke="rgb(255 255 255 / 0.06)" strokeWidth="8" fill="none" />
                  <circle cx="56" cy="56" r={r} stroke="url(#pp)" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * 0.26} />
                </svg>
                <div className="relative text-center">
                  <span className="block text-3xl font-semibold leading-none text-white">74</span>
                  <span className="mt-1 block text-[9px] uppercase tracking-[0.16em] text-slate-500">Overall</span>
                </div>
              </div>
              <p className="text-[12px] text-slate-400 sm:text-center">Strong foundation, a few quick wins</p>
            </div>
            <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-3">
              {BARS.map(([label, v, col]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-[11.5px]">
                    <span className="text-slate-400">{label}</span>
                    <span className="font-semibold text-slate-200">{v}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full" style={{ width: `${v}%`, background: col }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-3">
              <p className="mb-2 text-[11px] uppercase tracking-widest text-slate-500">Top recommendations</p>
              {['Quantify impact in your internship bullets', 'Add a links line (GitHub / LinkedIn)', 'Use consistent date formatting'].map((t, i) => (
                <div key={t} className="flex items-center gap-2 py-1 text-[12px] text-slate-300">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-brand-500/20 text-[9px] font-semibold text-brand-200">{i + 1}</span>
                  {t}
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-2">
              <p className="mb-2 text-[11px] uppercase tracking-widest text-slate-500">Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                {['React', 'Node.js', 'REST'].map((k) => (
                  <span key={k} className="flex items-center gap-1 rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-[11px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    {k}
                  </span>
                ))}
                {['Docker', 'CI/CD'].map((k) => (
                  <span key={k} className="flex items-center gap-1 rounded-md bg-amber-400/10 px-1.5 py-0.5 text-[11px] text-amber-300">
                    <AlertCircle className="h-3 w-3" />
                    {k}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
