import { Sparkles } from 'lucide-react';
import { scoreTone } from '../../utils/format';

function Scores({ f }) {
  const items = [
    ['Relevance', f.relevance],
    ['Clarity', f.clarity],
    ['Communication', f.communication],
    ['Technical', f.technicalCorrectness],
  ];
  const t = scoreTone(f.score);
  return (
    <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-8">
      <div className="flex items-baseline gap-2 sm:flex-col sm:items-start sm:gap-0">
        <span className={`display-num text-[48px] leading-none ${t.text}`}>{f.score}</span>
        <span className="text-[12px] text-slate-500 sm:mt-1.5">
          Answer score · <span className={`font-medium ${t.text}`}>{t.label}</span>
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:border-l sm:border-slate-200 sm:pl-8 md:grid-cols-4">
        {items.map(([k, v]) => {
          const valid = typeof v === 'number';
          const tone = scoreTone(v);
          return (
            <div key={k}>
              <dt className="flex items-baseline justify-between text-[12px] text-slate-500">
                {k}
                <span className={`tabular text-[13px] font-semibold ${valid ? tone.text : 'text-slate-400'}`}>{valid ? v : 'n/a'}</span>
              </dt>
              <dd className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100">
                <span className="block h-full rounded-full" style={{ width: `${valid ? v : 0}%`, background: tone.hex }} />
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

const SECTION_TONE = { good: 'bg-emerald-600', gap: 'bg-amber-500', next: 'bg-brand-500' };

function Section({ title, items, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="mb-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-slate-800">
        <span className={`h-1.5 w-1.5 rounded-full ${SECTION_TONE[tone]}`} aria-hidden />
        {title}
      </p>
      <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-600">
        {items.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </div>
  );
}

/** Coach feedback for one answer, rendered entirely from the AI evaluation stored on the server. */
export default function FeedbackPanel({ feedback }) {
  const f = feedback;
  return (
    <div className="space-y-7">
      <Scores f={f} />
      <p className="text-[15px] leading-relaxed text-slate-800">{f.summary}</p>
      <div className="grid gap-6 md:grid-cols-3">
        <Section title="What worked" items={f.strengths} tone="good" />
        <Section title="What was missing" items={f.missingPoints} tone="gap" />
        <Section title="How to improve" items={f.improvements} tone="next" />
      </div>
      <div className="rounded-[12px] border border-brand-100 bg-brand-50/50 p-5">
        <p className="mb-2 flex items-center gap-2 text-[12.5px] font-semibold text-brand-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> A stronger version of your answer
        </p>
        <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-slate-800">{f.improvedAnswer}</p>
        <p className="mt-2.5 text-[12px] text-slate-500">Replace any [placeholders] with your real details.</p>
      </div>
    </div>
  );
}
