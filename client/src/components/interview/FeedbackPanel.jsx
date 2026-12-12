import { ThumbsUp, AlertCircle, TrendingUp, Sparkles } from 'lucide-react';
import { ScoreRing, ScoreBar } from '../ui/Score';
import { SectionLabel } from '../ui/Card';
import { scoreTone } from '../../utils/format';

function List({ icon, title, items, dot, labelCls }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-xl border border-white/[0.05] bg-white/[0.015] p-4">
      <SectionLabel icon={icon} className={labelCls}>
        {title}
      </SectionLabel>
      <ul className="space-y-1.5">
        {items.map((s, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-slate-300">
            <span className={`mt-[8px] h-1 w-1 shrink-0 rounded-full ${dot}`} /> {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Coach feedback for one answer — rendered entirely from the AI evaluation stored on the server. */
export default function FeedbackPanel({ feedback }) {
  const f = feedback;
  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex flex-col gap-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:flex-row sm:items-center">
        <ScoreRing score={f.score} size={96} stroke={7} label="Score" />
        <div className="grid flex-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          <ScoreBar label="Relevance" score={f.relevance} />
          <ScoreBar label="Clarity" score={f.clarity} />
          <ScoreBar label="Communication" score={f.communication} />
          <ScoreBar label="Technical correctness" score={f.technicalCorrectness} hint="Not applicable" />
        </div>
      </div>
      <p className={`border-l-2 pl-4 text-[13.5px] leading-relaxed text-slate-200`} style={{ borderColor: scoreTone(f.score).hex }}>
        {f.summary}
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        <List icon={ThumbsUp} title="What worked" items={f.strengths} dot="bg-emerald-400" labelCls="!text-emerald-300/80" />
        <List icon={AlertCircle} title="Missing points" items={f.missingPoints} dot="bg-amber-300" labelCls="!text-amber-300/80" />
        <List icon={TrendingUp} title="How to improve" items={f.improvements} dot="bg-brand-400" labelCls="!text-brand-300/80" />
      </div>
      <div className="rounded-xl border border-brand-400/20 bg-gradient-to-br from-brand-500/[0.08] to-transparent p-4">
        <SectionLabel icon={Sparkles} className="!text-brand-300">
          Your answer, improved
        </SectionLabel>
        <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-200">{f.improvedAnswer}</p>
        <p className="mt-2.5 text-xs text-slate-500">Replace any [placeholders] with your real details.</p>
      </div>
    </div>
  );
}
