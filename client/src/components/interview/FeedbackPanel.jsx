import { scoreTone } from '../../utils/format';

function Scores({ f }) {
  const items = [
    ['Overall', f.score],
    ['Relevance', f.relevance],
    ['Clarity', f.clarity],
    ['Communication', f.communication],
    ['Technical', f.technicalCorrectness],
  ];
  return (
    <dl className="grid grid-cols-3 gap-y-3 sm:grid-cols-5">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[12px] text-slate-500">{k}</dt>
          <dd className={`tabular text-[17px] font-semibold ${typeof v === 'number' ? scoreTone(v).text : 'text-slate-400'}`}>{typeof v === 'number' ? v : 'n/a'}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="mb-1 text-[12.5px] font-medium text-slate-600">{title}</p>
      <ul className="list-disc space-y-0.5 pl-4 text-[13.5px] leading-relaxed text-slate-700 marker:text-slate-400">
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
    <div className="space-y-5">
      <Scores f={f} />
      <p className="text-[14px] leading-relaxed text-slate-800">{f.summary}</p>
      <div className="grid gap-5 md:grid-cols-3">
        <Section title="What worked" items={f.strengths} />
        <Section title="Missing" items={f.missingPoints} />
        <Section title="How to improve" items={f.improvements} />
      </div>
      <div className="border-l-2 border-brand-500/60 pl-4">
        <p className="mb-1 text-[12.5px] font-medium text-slate-600">Your answer, improved</p>
        <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-800">{f.improvedAnswer}</p>
        <p className="mt-1.5 text-[12px] text-slate-400">Replace any [placeholders] with your real details.</p>
      </div>
    </div>
  );
}
