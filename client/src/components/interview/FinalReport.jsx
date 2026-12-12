import { Link } from 'react-router-dom';
import { Trophy, ThumbsUp, AlertTriangle, ListChecks, BookOpen, BarChart3, ChevronDown, RotateCcw } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { ScoreRing, ScoreBar, Badge } from '../ui/Score';
import FeedbackPanel from './FeedbackPanel';
import { LABELS, formatDateTime, scoreTone } from '../../utils/format';

const READY_TONE = { not_ready: 'red', needs_practice: 'amber', almost_ready: 'indigo', ready: 'green' };

function Bullets({ items }) {
  return (
    <ul className="space-y-2">
      {items.map((s, i) => (
        <li key={i} className="flex gap-2 text-sm text-slate-300">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400/70" /> {s}
        </li>
      ))}
    </ul>
  );
}

export default function FinalReport({ session }) {
  const s = session.summary;
  const b = s.breakdown;
  return (
    <div className="space-y-6 animate-slide-up">
      <Card className="relative flex flex-col gap-6 overflow-hidden sm:flex-row sm:items-center">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl" style={{ background: scoreTone(session.finalScore).hex, opacity: 0.1 }} />
        <div className="relative">
          <ScoreRing score={session.finalScore} size={156} stroke={10} label="Overall" sublabel={scoreTone(session.finalScore).label} />
        </div>
        <div className="relative flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" aria-hidden />
            <h2 className="text-xl font-semibold">Interview readiness</h2>
            <Badge tone={READY_TONE[s.readinessLevel]}>{LABELS[s.readinessLevel]}</Badge>
          </div>
          <p className="mt-3 text-[14.5px] leading-relaxed text-slate-200">{s.summary}</p>
          <p className="mt-2 text-sm text-slate-400">{s.readinessExplanation}</p>
          <p className="mt-3 text-xs text-slate-500">
            {session.role} · {LABELS[session.config.interviewType]} · {LABELS[session.config.difficulty]} · answered {b.answered}/{b.total} · {formatDateTime(session.completedAt)}
          </p>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader icon={BarChart3} title="Performance breakdown" subtitle="Averages across your answered questions" />
          <div className="space-y-3">
            <ScoreBar label="Relevance" score={b.relevance} />
            <ScoreBar label="Clarity" score={b.clarity} />
            <ScoreBar label="Communication" score={b.communication} />
            <ScoreBar label="Technical correctness" score={b.technicalCorrectness} />
          </div>
          <div className="mt-6 flex items-end gap-2" role="img" aria-label="Score per question">
            {b.perQuestion.map((q) => (
              <div key={q.index} className="flex flex-1 flex-col items-center gap-1">
                <span className="tabular text-[11px] text-slate-400">{q.score ?? '—'}</span>
                <div className="flex h-24 w-full items-end overflow-hidden rounded-md bg-white/[0.04]">
                  <div className="w-full rounded-md transition-[height] duration-700" style={{ height: `${q.score ?? 0}%`, background: `linear-gradient(180deg, ${scoreTone(q.score).hex}, ${scoreTone(q.score).hex2})` }} />
                </div>
                <span className="text-[11px] text-slate-500">Q{q.index + 1}</span>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader icon={ThumbsUp} tone="green" title="Strengths" />
            <Bullets items={s.strengths} />
          </Card>
          <Card>
            <CardHeader icon={AlertTriangle} tone="amber" title="Weaknesses" />
            <Bullets items={s.weaknesses} />
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader icon={ListChecks} title="Improvement recommendations" />
          <Bullets items={s.recommendations} />
        </Card>
        <Card>
          <CardHeader icon={BookOpen} tone="sky" title="Topics to study" />
          <div className="flex flex-wrap gap-2">
            {s.topicsToStudy.map((t) => (
              <Badge key={t} tone="indigo">
                {t}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Question-by-question review" />
        <div className="space-y-3">
          {session.questions.map((q, i) => (
            <details key={i} className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <summary className="flex cursor-pointer list-none items-start gap-3">
                <span className="mt-0.5 text-xs font-semibold text-brand-300">Q{i + 1}</span>
                <span className="flex-1 text-sm text-slate-200">{q.text}</span>
                <Badge tone={scoreTone(q.feedback?.score).badge}>{q.feedback ? `${q.feedback.score}` : 'Skipped'}</Badge>
                <ChevronDown className="h-4 w-4 text-slate-500 transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-4 space-y-4 border-t border-white/[0.06] pt-4">
                {q.answer ? (
                  <>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">Your answer</p>
                      <p className="whitespace-pre-wrap text-sm text-slate-300">{q.answer}</p>
                    </div>
                    {q.feedback && <FeedbackPanel feedback={q.feedback} />}
                  </>
                ) : (
                  <p className="text-sm text-slate-500">Not answered.</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link to="/interview" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-400">
          <RotateCcw className="h-4 w-4" aria-hidden /> Practice again
        </Link>
        <Link to="/history" className="inline-flex h-10 items-center rounded-[10px] border border-white/10 px-5 text-sm font-medium text-slate-300 hover:bg-white/[0.05]">
          Compare with past attempts
        </Link>
      </div>
    </div>
  );
}
