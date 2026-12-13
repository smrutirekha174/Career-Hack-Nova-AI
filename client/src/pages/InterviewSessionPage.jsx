import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, MessageSquareText, CheckCircle2, Circle } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ScoreBadge } from '../components/ui/Score';
import { AiWorking, ErrorState, Skeleton, EmptyState } from '../components/ui/Feedback';
import FeedbackPanel from '../components/interview/FeedbackPanel';
import FinalReport from '../components/interview/FinalReport';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import { LABELS } from '../utils/format';

const ANSWER_MAX = 4000;
// Drafts are kept in sessionStorage so a failed request or refresh never loses the user's answer.
const draftKey = (id, i) => `interview-draft:${id}:${i}`;
const readDraft = (id, i) => {
  try {
    return sessionStorage.getItem(draftKey(id, i)) || '';
  } catch {
    return '';
  }
};
const writeDraft = (id, i, v) => {
  try {
    if (v) sessionStorage.setItem(draftKey(id, i), v);
    else sessionStorage.removeItem(draftKey(id, i));
  } catch {
    /* storage unavailable */
  }
};

function QuestionBlock({ question, index, total }) {
  return (
    <div>
      <p className="mb-1.5 text-[12.5px] text-slate-500">
        Interviewer · Question {index + 1} of {total} · {LABELS[question.category] || question.category}
        {question.focus ? ` · ${question.focus}` : ''}
      </p>
      <p className="text-[19px] font-semibold leading-snug tracking-[-0.01em] text-slate-900">{question.text}</p>
    </div>
  );
}

function AnswerBlock({ text }) {
  return (
    <div>
      <p className="mb-1.5 text-[12.5px] text-slate-500">Your answer</p>
      <p className="whitespace-pre-wrap border-l-2 border-slate-200 pl-4 text-[14px] leading-relaxed text-slate-700">{text}</p>
    </div>
  );
}

function ProgressPanel({ session, index, onSelect, disabled }) {
  return (
    <Card className="!p-2">
      <p className="px-2 pb-1.5 pt-1 text-[12.5px] text-slate-500">Questions</p>
      <ol className="space-y-px">
        {session.questions.map((q, i) => {
          const active = i === index;
          return (
            <li key={i}>
              <button
                onClick={() => onSelect(i)}
                disabled={disabled}
                aria-current={active ? 'step' : undefined}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors ${active ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}`}
              >
                {q.answer ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-label="Answered" /> : <Circle className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-brand-600' : 'text-slate-400'}`} aria-label="Not answered" />}
                <span className="line-clamp-1 flex-1">
                  {i + 1}. {q.text}
                </span>
                {q.feedback && <ScoreBadge score={q.feedback.score} />}
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export default function InterviewSessionPage() {
  const { id } = useParams();
  const toast = useToast();
  const [session, setSession] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const s = await interviewService.get(id);
      setSession(s);
      const firstOpen = s.questions.findIndex((q) => !q.answer);
      const start = firstOpen === -1 ? s.questions.length - 1 : firstOpen;
      setIndex(start);
      setAnswer(readDraft(id, start));
    } catch (err) {
      setLoadError(err);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching on mount
    load();
  }, [load]);

  const goTo = (i) => {
    setIndex(i);
    setAnswer(readDraft(id, i));
    setSubmitError(null);
  };

  const question = session?.questions[index];
  const answeredCount = useMemo(() => session?.questions.filter((q) => q.answer).length || 0, [session]);
  const total = session?.questions.length || 0;
  const isLast = index === total - 1;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const submit = async (e) => {
    e?.preventDefault();
    if (wordCount < 3) {
      setSubmitError({ message: 'Write at least a few words so the coach can give useful feedback.' });
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await interviewService.answer(id, index, answer.trim());
      setSession(res.interview);
      writeDraft(id, index, '');
    } catch (err) {
      setSubmitError(err); // answer stays in the textarea and in sessionStorage
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const finish = async () => {
    setFinishing(true);
    setFinishError(null);
    try {
      const s = await interviewService.complete(id);
      setSession(s);
      toast.success('Interview complete — here is your report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFinishError(err);
      toast.error(err.message);
    } finally {
      setFinishing(false);
    }
  };

  if (loadError)
    return loadError.status === 404 ? (
      <EmptyState icon={MessageSquareText} title="Interview not found" description="It may have been deleted, or it belongs to another account." action={<Link className="text-sm font-medium text-brand-600" to="/interview">Start a new interview</Link>} />
    ) : (
      <ErrorState error={loadError} onRetry={load} title="Could not load interview" />
    );

  if (!session)
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );

  if (session.status === 'completed') {
    return (
      <>
        <PageHeader eyebrow="Interview report" title={session.role} description={`${LABELS[session.config.interviewType]} interview · ${LABELS[session.config.experienceLevel]} · ${LABELS[session.config.difficulty]}`} />
        <FinalReport session={session} />
      </>
    );
  }

  const pct = Math.round((answeredCount / total) * 100);

  return (
    <>
      <PageHeader
        eyebrow={`${LABELS[session.config.interviewType]} interview · ${LABELS[session.config.experienceLevel]} · ${LABELS[session.config.difficulty]}`}
        title={session.role}
        actions={
          <Button variant="secondary" loading={finishing} disabled={!answeredCount || submitting} onClick={finish} title={answeredCount ? '' : 'Answer at least one question first'}>
            {answeredCount === total ? 'Get final report' : 'End & get report'}
          </Button>
        }
      />

      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-[12.5px]">
          <span className="text-slate-600">
            Question <span className="text-slate-900">{index + 1}</span> of {total}
          </span>
          <span className="tabular text-slate-500">
            {answeredCount}/{total} answered · {pct}%
          </span>
        </div>
        <div className="flex gap-1.5" role="tablist" aria-label="Questions">
          {session.questions.map((q, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === index}
              aria-label={`Question ${i + 1}${q.answer ? ' (answered)' : ''}`}
              disabled={submitting}
              onClick={() => goTo(i)}
              className={`h-1 flex-1 rounded-full transition-colors ${i === index ? 'bg-brand-500' : q.answer ? 'bg-emerald-500' : 'bg-slate-200 hover:bg-slate-300'}`}
            />
          ))}
        </div>
      </div>

      {finishing && (
        <div className="mb-5">
          <AiWorking title="Writing your final report" steps={['Reviewing answers', 'Computing breakdown', 'Writing study plan']} />
        </div>
      )}
      {finishError && (
        <div className="mb-5">
          <ErrorState error={finishError} onRetry={finish} title="Could not generate the report — your answers are saved" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        {/* Interview room */}
        <section key={index} className="surface min-w-0 space-y-6 p-5 sm:p-6" aria-label="Interview">
          <QuestionBlock question={question} index={index} total={total} />

          {question.answer && question.feedback ? (
            <>
              <AnswerBlock text={question.answer} />
              <div className="border-t border-slate-200 pt-5">
                <p className="mb-4 text-[13px] font-medium text-slate-600">Feedback</p>
                <FeedbackPanel feedback={question.feedback} />
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5">
                <Button variant="ghost" icon={ArrowLeft} disabled={index === 0} onClick={() => goTo(index - 1)}>
                  Previous
                </Button>
                {isLast ? (
                  <Button loading={finishing} onClick={finish}>
                    Finish interview
                  </Button>
                ) : (
                  <Button iconRight={ArrowRight} onClick={() => goTo(index + 1)}>
                    Next question
                  </Button>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              {question.category === 'behavioral' && <p className="text-[12.5px] text-slate-500">Tip: structure your answer as Situation, Task, Action, Result.</p>}
              <div className="rounded-md border border-slate-200 bg-ink-950 transition-colors focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/60">
                <label htmlFor="answer" className="sr-only">
                  Your answer
                </label>
                <textarea
                  id="answer"
                  value={answer}
                  maxLength={ANSWER_MAX}
                  disabled={submitting}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    writeDraft(id, index, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit(e);
                  }}
                  placeholder="Type your answer as you would say it in the interview…"
                  className="block min-h-44 w-full resize-y rounded-t-md bg-transparent px-3.5 py-3 text-[14px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                />
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-3 py-2.5">
                  <span className="tabular text-xs text-slate-500">
                    {wordCount} words · {answer.length}/{ANSWER_MAX}
                  </span>
                  <span className="hidden text-xs text-slate-400 sm:inline">
                    · <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> to submit
                  </span>
                  <div className="ml-auto flex gap-2">
                    {!isLast && (
                      <Button variant="ghost" size="sm" disabled={submitting} onClick={() => goTo(index + 1)}>
                        Skip
                      </Button>
                    )}
                    <Button type="submit" size="sm" loading={submitting}>
                      Submit answer
                    </Button>
                  </div>
                </div>
              </div>
              {submitError && <ErrorState error={submitError} onRetry={wordCount >= 3 ? submit : undefined} title="Your answer was not lost" />}
              {submitting && <AiWorking title="Evaluating your answer" />}
              <div className="flex">
                <Button variant="ghost" size="sm" icon={ArrowLeft} disabled={index === 0 || submitting} onClick={() => goTo(index - 1)}>
                  Previous question
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Progress side panel */}
        <aside className="hidden lg:block">
          <div className="space-y-4 lg:sticky lg:top-20">
            <ProgressPanel session={session} index={index} onSelect={goTo} disabled={submitting} />
            <p className="px-2 text-[12.5px] leading-relaxed text-slate-500">Each answer is scored for relevance, clarity, communication and (where relevant) technical accuracy.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
