import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, MessageSquareText, CheckCircle2, Check } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Score';
import { AiWorking, ErrorState, Skeleton, EmptyState } from '../components/ui/Feedback';
import FeedbackPanel from '../components/interview/FeedbackPanel';
import FinalReport from '../components/interview/FinalReport';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import { LABELS, scoreTone } from '../utils/format';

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
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow">
          Question {index + 1} of {total}
        </span>
        <Badge tone="sky">{LABELS[question.category] || question.category}</Badge>
        {question.focus && <Badge>{question.focus}</Badge>}
      </div>
      <p className="display mt-4 text-[24px] leading-[1.3] sm:text-[28px]">{question.text}</p>
    </div>
  );
}

function AnswerBlock({ text }) {
  return (
    <div>
      <p className="eyebrow mb-2.5">Your answer</p>
      <p className="whitespace-pre-wrap border-l-2 border-navy-900 pl-5 text-[14.5px] leading-relaxed text-slate-700">{text}</p>
    </div>
  );
}

function QuestionRail({ session, index, onSelect, disabled }) {
  return (
    <ol className="flex items-center" role="tablist" aria-label="Questions">
      {session.questions.map((q, i) => {
        const active = i === index;
        const done = !!q.answer;
        return (
          <li key={i} className="flex flex-1 items-center last:flex-none">
            <button
              role="tab"
              aria-selected={active}
              aria-label={`Question ${i + 1}${done ? ' (answered)' : ''}`}
              disabled={disabled}
              onClick={() => onSelect(i)}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12.5px] font-semibold tabular transition-colors ${active ? 'bg-navy-900 text-white ring-4 ring-navy-900/10' : done ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-300 hover:ring-slate-400'}`}
            >
              {done && !active ? <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden /> : i + 1}
            </button>
            {i < session.questions.length - 1 && <span className={`mx-1.5 h-px flex-1 ${done ? 'bg-emerald-600/40' : 'bg-slate-300'}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function ProgressPanel({ session, index, onSelect, disabled }) {
  return (
    <div className="surface-tint p-2">
      <p className="eyebrow px-3 pb-2 pt-2.5">All questions</p>
      <ol className="space-y-0.5">
        {session.questions.map((q, i) => {
          const active = i === index;
          return (
            <li key={i}>
              <button
                onClick={() => onSelect(i)}
                disabled={disabled}
                aria-current={active ? 'step' : undefined}
                className={`flex w-full items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[13px] transition-colors ${active ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgb(18_23_35/0.08)] ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70'}`}
              >
                <span className={`tabular mt-px w-4 shrink-0 text-[12px] font-semibold ${q.answer ? 'text-emerald-600' : active ? 'text-brand-600' : 'text-slate-400'}`}>{q.answer ? <CheckCircle2 className="h-3.5 w-3.5" aria-label="Answered" /> : i + 1}</span>
                <span className="line-clamp-2 flex-1 leading-snug">{q.text}</span>
                {q.feedback && <span className={`tabular shrink-0 text-[12.5px] font-semibold ${scoreTone(q.feedback.score).text}`}>{q.feedback.score}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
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
        <PageHeader eyebrow="Interview report" title={session.role} description={`${LABELS[session.config.interviewType]} interview · ${LABELS[session.config.experienceLevel]} · ${LABELS[session.config.difficulty]}`} actions={<Button as={Link} to="/history" variant="secondary" icon={ArrowLeft}>All interviews</Button>} />
        <FinalReport session={session} />
      </>
    );
  }

  return (
    <>
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">
            Live session · {LABELS[session.config.interviewType]} · {LABELS[session.config.experienceLevel]} · {LABELS[session.config.difficulty]}
          </p>
          <h1 className="display mt-3 text-[30px] leading-tight sm:text-[34px]">{session.role}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <span className="tabular text-[13px] text-slate-500">
            <span className="font-semibold text-slate-900">{answeredCount}</span> of {total} answered
          </span>
          <Button variant="secondary" loading={finishing} disabled={!answeredCount || submitting} onClick={finish} title={answeredCount ? '' : 'Answer at least one question first'}>
            {answeredCount === total ? 'Get final report' : 'End & get report'}
          </Button>
        </div>
      </header>

      <div className="mb-8">
        <QuestionRail session={session} index={index} onSelect={goTo} disabled={submitting} />
      </div>

      {finishing && (
        <div className="mb-6">
          <AiWorking title="Writing your final report" steps={['Reviewing answers', 'Computing breakdown', 'Writing study plan']} />
        </div>
      )}
      {finishError && (
        <div className="mb-6">
          <ErrorState error={finishError} onRetry={finish} title="Could not generate the report — your answers are saved" />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Interview stage */}
        <section key={index} className="surface min-w-0 overflow-hidden animate-slide-up" aria-label="Interview">
          <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-6 py-7 sm:px-9 sm:py-9">
            <QuestionBlock question={question} index={index} total={total} />
          </div>

          {question.answer && question.feedback ? (
            <div className="space-y-8 px-6 py-7 sm:px-9">
              <AnswerBlock text={question.answer} />
              <div className="border-t border-slate-200 pt-7">
                <p className="eyebrow mb-5">Coach feedback</p>
                <FeedbackPanel feedback={question.feedback} />
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-6">
                <Button variant="ghost" icon={ArrowLeft} disabled={index === 0} onClick={() => goTo(index - 1)}>
                  Previous
                </Button>
                {isLast ? (
                  <Button variant="dark" loading={finishing} onClick={finish}>
                    Finish interview
                  </Button>
                ) : (
                  <Button variant="dark" iconRight={ArrowRight} onClick={() => goTo(index + 1)}>
                    Next question
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={submit}>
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
                className="block min-h-[260px] w-full resize-y bg-white px-6 py-6 text-[15px] leading-[1.75] text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60 sm:px-9"
              />
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 sm:px-9">
                <span className="tabular text-[12.5px] text-slate-500">
                  {wordCount} words · {answer.length.toLocaleString()}/{ANSWER_MAX.toLocaleString()}
                </span>
                <span className="hidden text-[12px] text-slate-400 md:inline">
                  <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> to submit
                </span>
                <div className="ml-auto flex gap-2">
                  <Button variant="ghost" size="sm" icon={ArrowLeft} disabled={index === 0 || submitting} onClick={() => goTo(index - 1)} aria-label="Previous question" className="max-sm:px-2">
                    <span className="max-sm:hidden">Previous</span>
                  </Button>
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
              {(submitError || submitting) && (
                <div className="space-y-3 border-t border-slate-200 p-5 sm:px-9">
                  {submitError && <ErrorState error={submitError} onRetry={wordCount >= 3 ? submit : undefined} title="Your answer was not lost" />}
                  {submitting && <AiWorking title="Evaluating your answer" />}
                </div>
              )}
            </form>
          )}
        </section>

        {/* Side rail */}
        <aside className="min-w-0">
          <div className="space-y-5 lg:sticky lg:top-24">
            {!question.answer && question.category === 'behavioral' && (
              <div className="rounded-[var(--radius-card)] border border-brand-100 bg-brand-50/60 p-5">
                <p className="eyebrow !text-brand-700">Structure tip</p>
                <ul className="mt-3 grid grid-cols-2 gap-2 text-[12.5px] text-slate-700">
                  {['Situation', 'Task', 'Action', 'Result'].map((w) => (
                    <li key={w} className="flex items-center gap-2">
                      <span className="grid h-5 w-5 place-items-center rounded bg-white text-[11px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-200">{w[0]}</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="max-lg:hidden">
              <ProgressPanel session={session} index={index} onSelect={goTo} disabled={submitting} />
            </div>
            <p className="px-1 text-[12.5px] leading-relaxed text-slate-500">Each answer is scored for relevance, clarity, communication and, where relevant, technical accuracy. Drafts are kept if you refresh.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
