import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History } from 'lucide-react';
import { LogoMark } from '../Logo';

const ROWS = [
  ['ATS compatibility', 84, 'Standard headings; contact details parse cleanly.'],
  ['Experience', 68, 'Bullets describe tasks, not outcomes.'],
  ['Skills', 74, 'Good web stack; no testing tools listed.'],
  ['Formatting', 52, 'Mixed date formats across sections.'],
];
const hex = (v) => (v >= 80 ? '#13875c' : v >= 60 ? '#2f57e4' : v >= 40 ? '#c27606' : '#c2412d');

/**
 * A static replica of the real Resume Analyzer report, drawn with the app's own styles.
 * Labelled as an example; it is not presented as anyone's real data.
 */
export default function ProductPreview() {
  const score = 71;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="overflow-hidden rounded-[18px] bg-white text-left shadow-[0_40px_80px_-30px_rgb(9_16_29/0.45),0_0_0_1px_rgb(9_16_29/0.08)]" aria-label="Example of the Resume Analyzer report" role="img">
      <div className="grid grid-cols-12">
        <div className="col-span-3 hidden bg-navy-900 p-3 md:block">
          <div className="mb-5 flex items-center gap-2 px-1.5 pt-1">
            <LogoMark className="h-6 w-6" tone="brand" />
            <span className="font-display text-[14px] text-white">CareerPilot</span>
          </div>
          {[
            [LayoutDashboard, 'Overview'],
            [History, 'History'],
            [FileSearch, 'Resume Analyzer', true],
            [Wand2, 'Resume Tailor'],
            [MessagesSquare, 'Mock Interview'],
          ].map(([Icon, label, active]) => (
            <div key={label} className={`mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-[11.5px] ${active ? 'bg-white/[0.08] text-white' : 'text-navy-300'}`}>
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-brand-300' : 'text-navy-400'}`} /> {label}
            </div>
          ))}
        </div>
        <div className="col-span-12 bg-paper p-4 sm:p-6 md:col-span-9">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">Example report · smruti_rekha_nayak_resume.pdf</p>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">Sample data</span>
          </div>
          <div className="mt-3 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-5 p-4 sm:p-5">
              <div className="relative h-[84px] w-[84px] shrink-0">
                <svg width="84" height="84" className="-rotate-90" aria-hidden>
                  <circle cx="42" cy="42" r={r} fill="none" stroke="#ece9e2" strokeWidth="7" />
                  <circle cx="42" cy="42" r={r} fill="none" stroke="#2f57e4" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
                </svg>
                <span className="display-num absolute inset-0 grid place-items-center text-[26px] text-slate-900">{score}</span>
              </div>
              <div className="min-w-0">
                <p className="font-display text-[15px] leading-snug text-slate-900 sm:text-[17px]">A focused early-career resume; impact is under-quantified and dates are inconsistent.</p>
                <p className="mt-1.5 text-[11px] text-slate-500">Strongest: ATS compatibility · Needs attention: Formatting</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-px border-t border-slate-200 bg-slate-200">
              {ROWS.map(([k, v, note]) => (
                <div key={k} className="bg-slate-50 px-4 py-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium text-slate-700">{k}</span>
                    <span className="display-num text-[17px]" style={{ color: hex(v) }}>
                      {v}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-slate-200">
                    <div className="h-full rounded-full" style={{ width: `${v}%`, background: hex(v) }} />
                  </div>
                  <p className="mt-1.5 hidden text-[10.5px] leading-snug text-slate-500 sm:block">{note}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <span className="display-num text-[18px] leading-none text-brand-500">01</span>
            <div>
              <p className="text-[12px] font-semibold text-slate-900">Quantify the impact of your internship</p>
              <p className="mt-0.5 text-[11px] text-slate-500">e.g. “reduced API latency by [X]%” — replace the placeholder with your real number.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
