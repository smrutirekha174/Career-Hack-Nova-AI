import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { SectionTitle } from '../ui/Card';
import { ScoreRing } from '../ui/Score';
import Button from '../ui/Button';
import FeedbackPanel from './FeedbackPanel';
import { NavyOrbit } from '../art/Art';
import { LABELS, formatDateTime, scoreTone } from '../../utils/format';

const READY = {
  not_ready: { cls: 'text-red-300', dot: 'bg-red-400', step: 0 },
  needs_practice: { cls: 'text-amber-300', dot: 'bg-amber-400', step: 1 },
  almost_ready: { cls: 'text-brand-300', dot: 'bg-brand-400', step: 2 },
  ready: { cls: 'text-emerald-300', dot: 'bg-emerald-400', step: 3 },
};
const SCALE = ['not_ready', 'needs_practice', 'almost_ready', 'ready'];

function Points({ items, tone }) {
  return (
    <ul className="space-y-3">
      {items.map((s, i) => (
        <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-slate-700">
          <span className={`mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full ${tone}`} aria-hidden />
          {s}
        </li>
      ))}
    </ul>
  );
}

export default function FinalReport({ session }) {
  const s = session.summary;
  const b = s.breakdown;
  const ready = READY[s.readinessLevel] || READY.needs_practice;
  const avgs = [
    ['Relevance', b.relevance],
    ['Clarity', b.clarity],
    ['Communication', b.communication],
    ['Technical', b.technicalCorrectness],
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Navy result band */}
      <section className="surface-ink relative isolate overflow-hidden" aria-label="Result">
        <NavyOrbit className="pointer-events-none absolute -right-20 -top-40 -z-10 h-[520px] w-[520px] opacity-80" />
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[auto_minmax(0,1fr)_240px] lg:gap-10">
          <ScoreRing score={session.finalScore} size={168} stroke={10} label="Overall score" dark />
          <div className="min-w-0 self-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Readiness</p>
            <p className={`display mt-2 text-[32px] leading-tight ${ready.cls}`}>{LABELS[s.readinessLevel]}</p>
            <div className="mt-3 flex max-w-xs gap-1" aria-hidden>
              {SCALE.map((k, i) => (
                <span key={k} className={`h-1 flex-1 rounded-full ${i <= ready.step ? ready.dot : 'bg-white/10'}`} />
              ))}
            </div>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-navy-200">{s.summary}</p>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-navy-400">{s.readinessExplanation}</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-center border-white/[0.08] lg:grid-cols-1 lg:border-l lg:pl-8">
            {avgs.map(([k, v]) => {
              const valid = typeof v === 'number';
              return (
                <div key={k}>
                  <dt className="flex items-baseline justify-between text-[12px] text-navy-400">
                    {k} <span className="display-num text-[18px] text-white">{valid ? v : 'n/a'}</span>
                  </dt>
                  <dd className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full" style={{ width: `${valid ? v : 0}%`, background: scoreTone(v).hex }} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
        <p className="border-t border-white/[0.08] px-6 py-3.5 text-[12px] text-navy-400 sm:px-9">
          Answered {b.answered} of {b.total} · completed {formatDateTime(session.completedAt)} · unanswered questions count as 0
        </p>
      </section>

      {/* Strengths / weaknesses */}
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        <section aria-labelledby="st-h">
          <SectionTitle id="st-h">Strengths</SectionTitle>
          <Points items={s.strengths} tone="bg-emerald-600" />
        </section>
        <section aria-labelledby="wk-h">
          <SectionTitle id="wk-h">To improve</SectionTitle>
          <Points items={s.weaknesses} tone="bg-amber-500" />
        </section>
      </div>

      {/* Plan */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        <section aria-labelledby="rc-h" className="min-w-0">
          <SectionTitle id="rc-h">Your practice plan</SectionTitle>
          <ol className="divide-y divide-slate-200 border-b border-slate-200">
            {s.recommendations.map((r, i) => (
              <li key={i} className="flex gap-4 py-4 first:pt-1">
                <span className="display-num w-8 shrink-0 text-[22px] leading-none text-brand-500">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-[14px] leading-relaxed text-slate-800">{r}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="tp-h" className="min-w-0">
          <SectionTitle id="tp-h">Topics to study</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {s.topicsToStudy.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Per-question review */}
      <section aria-labelledby="qq-h">
        <SectionTitle id="qq-h">Question by question</SectionTitle>
        <div className="surface divide-y divide-slate-100 overflow-hidden">
          {session.questions.map((q, i) => (
            <details key={i} className="group">
              <summary className="flex cursor-pointer list-none items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50 sm:px-6">
                <span className="display-num w-6 shrink-0 text-[18px] leading-6 text-slate-400">{i + 1}</span>
                <span className="min-w-0 flex-1 text-[14px] leading-6 text-slate-800">{q.text}</span>
                <span className="hidden shrink-0 text-[12px] leading-6 text-slate-500 sm:inline">{LABELS[q.category] || q.category}</span>
                <span className={`tabular w-14 shrink-0 text-right text-[14px] font-semibold leading-6 ${q.feedback ? scoreTone(q.feedback.score).text : 'text-slate-400'}`}>{q.feedback ? q.feedback.score : 'Skipped'}</span>
                <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="space-y-6 border-t border-slate-100 bg-slate-50/40 px-5 py-6 sm:pl-16 sm:pr-8">
                {q.answer ? (
                  <>
                    <div>
                      <p className="eyebrow mb-2">Your answer</p>
                      <p className="whitespace-pre-wrap border-l-2 border-navy-900 pl-4 text-[14px] leading-relaxed text-slate-700">{q.answer}</p>
                    </div>
                    {q.feedback && <FeedbackPanel feedback={q.feedback} />}
                  </>
                ) : (
                  <p className="text-[13.5px] text-slate-500">Not answered.</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button as={Link} to="/interview" variant="dark" size="lg" iconRight={ArrowRight}>
          Practice again
        </Button>
        <Button as={Link} to="/history" variant="secondary" size="lg">
          Compare with past attempts
        </Button>
      </div>
    </div>
  );
}
