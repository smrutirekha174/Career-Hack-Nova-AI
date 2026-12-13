import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History } from 'lucide-react';

const ROWS = [
  ['ATS compatibility', 84, 'Standard headings; contact details parse cleanly.'],
  ['Experience', 68, 'Bullets describe tasks, not outcomes.'],
  ['Skills', 74, 'Good web stack; no testing tools listed.'],
  ['Formatting', 52, 'Mixed date formats across sections.'],
];
const tone = (v) => (v >= 80 ? 'text-emerald-600' : v >= 60 ? 'text-slate-800' : 'text-amber-600');

/**
 * A static replica of the real Resume Analyzer report screen, rendered with the app's own styles.
 * Clearly labelled as an example; it is not presented as anyone's real data.
 */
export default function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-2xl shadow-slate-900/[0.08]" aria-label="Example of the Resume Analyzer report" role="img">
      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-ink-950 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
        <span className="ml-auto text-[11px] text-slate-400">Example report</span>
      </div>
      <div className="grid grid-cols-12">
        <div className="col-span-3 hidden border-r border-slate-200 bg-ink-950 p-2 md:block">
          {[
            [LayoutDashboard, 'Dashboard'],
            [FileSearch, 'Resume Analyzer', true],
            [Wand2, 'Resume Tailor'],
            [MessagesSquare, 'Mock Interview'],
            [History, 'History'],
          ].map(([Icon, label, active]) => (
            <div key={label} className={`mb-px flex items-center gap-2 rounded px-2 py-1.5 text-[11.5px] ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-500'}`}>
              <Icon className="h-3 w-3" /> {label}
            </div>
          ))}
        </div>
        <div className="col-span-12 p-4 sm:p-5 md:col-span-9">
          <p className="text-[11px] text-slate-500">priya_sharma_resume.pdf</p>
          <div className="mt-1 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <p className="text-[15px] font-semibold text-slate-900">Resume analysis</p>
            <p className="flex items-baseline gap-1 leading-none">
              <span className="text-[28px] font-semibold text-slate-900">71</span>
              <span className="text-[11px] text-slate-500">/100</span>
            </p>
          </div>
          <table className="mt-2 w-full text-[11.5px]">
            <tbody>
              {ROWS.map(([k, v, note]) => (
                <tr key={k} className="border-b border-slate-200 last:border-0">
                  <td className="py-2 pr-3 text-slate-700">{k}</td>
                  <td className={`w-10 py-2 pr-3 text-right font-medium tabular-nums ${tone(v)}`}>{v}</td>
                  <td className="hidden py-2 text-slate-500 sm:table-cell">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-[10.5px] font-medium uppercase tracking-[0.06em] text-slate-500">Top recommendation</p>
          <p className="mt-1 text-[12px] text-slate-700">Quantify the impact of your internship bullets — e.g. “reduced API latency by [X]%”.</p>
        </div>
      </div>
    </div>
  );
}
