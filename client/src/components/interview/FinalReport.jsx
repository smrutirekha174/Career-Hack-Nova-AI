import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { ScoreRing } from '../ui/Score';
import FeedbackPanel from './FeedbackPanel';
import { LABELS, formatDateTime, scoreTone } from '../../utils/format';

const READY_CLS = { not_ready: 'text-red-400', needs_practice: 'text-amber-400', almost_ready: 'text-zinc-200', ready: 'text-emerald-400' };

function List({ items }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-[13.5px] leading-relaxed text-zinc-300 marker:text-zinc-600">
      {items.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ul>
  );
}

export default function FinalReport({ session }) {
  const s = session.summary;
  const b = s.breakdown;
  const avgs = [
    ['Relevance', b.relevance],
    ['Clarity', b.clarity],
    ['Communication', b.communication],
    ['Technical', b.technicalCorrectness],
  ];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card className="!p-0">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
          <ScoreRing score={session.finalScore} size={140} label="Overall score" />
          <div className="sm:border-l sm:border-white/[0.06] sm:pl-5">
            <p className={`text-[14px] font-medium ${READY_CLS[s.readinessLevel]}`}>{LABELS[s.readinessLevel]}</p>
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-zinc-300">{s.summary}</p>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-zinc-500">{s.readinessExplanation}</p>
            <p className="mt-3 text-[12px] text-zinc-600">
              Answered {b.answered} of {b.total} · completed {formatDateTime(session.completedAt)} · unanswered questions count as 0
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-2 border-t border-white/[0.06] sm:grid-cols-4">
          {avgs.map(([k, v], i) => (
            <div key={k} className={`px-5 py-3 ${i ? 'sm:border-l' : ''} ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t sm:border-t-0' : ''} border-white/[0.06]`}>
              <dt className="text-[12px] text-zinc-500">{k}</dt>
              <dd className={`tabular text-[17px] font-semibold ${typeof v === 'number' ? scoreTone(v).text : 'text-zinc-600'}`}>{typeof v === 'number' ? v : 'n/a'}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* Strengths / weaknesses */}
      <Card className="!p-0">
        <div className="grid md:grid-cols-2 md:divide-x md:divide-white/[0.06]">
          <div className="p-5">
            <h3 className="mb-3 text-[14px] font-semibold">Strengths</h3>
            <List items={s.strengths} />
          </div>
          <div className="border-t border-white/[0.06] p-5 md:border-t-0">
            <h3 className="mb-3 text-[14px] font-semibold">Weaknesses</h3>
            <List items={s.weaknesses} />
          </div>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Recommendations" />
          <List items={s.recommendations} />
        </Card>
        <Card>
          <CardHeader title="Topics to study" />
          <List items={s.topicsToStudy} />
        </Card>
      </div>

      {/* Per-question review */}
      <Card className="!p-0">
        <h3 className="px-5 pb-3 pt-4 text-[14px] font-semibold">Question by question</h3>
        <div className="divide-y divide-white/[0.05] border-t border-white/[0.06]">
          {session.questions.map((q, i) => (
            <details key={i} className="group">
              <summary className="flex cursor-pointer list-none items-start gap-3 px-5 py-3 hover:bg-white/[0.02]">
                <span className="tabular w-6 shrink-0 pt-px text-[13px] text-zinc-600">{i + 1}.</span>
                <span className="min-w-0 flex-1 text-[13.5px] text-zinc-200">{q.text}</span>
                <span className="hidden shrink-0 text-[12px] text-zinc-500 sm:inline">{LABELS[q.category] || q.category}</span>
                <span className={`tabular w-14 shrink-0 text-right text-[13px] font-medium ${q.feedback ? scoreTone(q.feedback.score).text : 'text-zinc-600'}`}>{q.feedback ? q.feedback.score : 'skipped'}</span>
                <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-600 transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="space-y-5 px-5 pb-5 pl-14">
                {q.answer ? (
                  <>
                    <div>
                      <p className="mb-1.5 text-[12.5px] text-zinc-500">Your answer</p>
                      <p className="whitespace-pre-wrap border-l-2 border-white/[0.12] pl-4 text-[13.5px] leading-relaxed text-zinc-300">{q.answer}</p>
                    </div>
                    {q.feedback && <FeedbackPanel feedback={q.feedback} />}
                  </>
                ) : (
                  <p className="text-[13px] text-zinc-500">Not answered.</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link to="/interview" className="inline-flex h-9 items-center rounded-md bg-brand-500 px-3.5 text-[13.5px] font-medium text-white hover:bg-brand-600">
          Practice again
        </Link>
        <Link to="/history" className="inline-flex h-9 items-center rounded-md border border-white/[0.1] px-3.5 text-[13.5px] text-zinc-200 hover:bg-white/[0.05]">
          Compare with past attempts
        </Link>
      </div>
    </div>
  );
}
