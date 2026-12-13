import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { StarArt, MetricsArt, KeywordArt } from '../art/Art';

/** Evergreen, general advice — not generated from the user's data. */
// eslint-disable-next-line react-refresh/only-export-components
export const TIPS = [
  {
    key: 'star',
    art: StarArt,
    tag: 'Interviews',
    title: 'Answer with STAR',
    text: 'Situation, Task, Action, Result — a simple shape that keeps behavioral answers specific and under two minutes.',
    to: '/interview',
    cta: 'Practice an answer',
  },
  {
    key: 'metrics',
    art: MetricsArt,
    tag: 'Resume',
    title: 'Put numbers on your impact',
    text: 'Reviewers scan for scale: users served, time saved, defects fixed. Use a [placeholder] until you confirm the real figure.',
    to: '/analyzer',
    cta: 'Check your bullets',
  },
  {
    key: 'keywords',
    art: KeywordArt,
    tag: 'Applications',
    title: 'Mirror the job’s language',
    text: 'Use the posting’s own words for skills you genuinely have. It helps applicant-tracking filters and human readers alike.',
    to: '/tailor',
    cta: 'Tailor for a job',
  },
];

export function TipCard({ tip, compact = false, link = true }) {
  const Art = tip.art;
  const Wrap = link ? Link : 'div';
  return (
    <Wrap to={link ? tip.to : undefined} className="group surface flex flex-col overflow-hidden transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
      <div className="overflow-hidden p-2.5 pb-0">
        <Art className="block h-auto w-full rounded-[10px] transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-5'}`}>
        <p className="eyebrow">{tip.tag}</p>
        <h3 className={`display mt-2 leading-snug ${compact ? 'text-[18px]' : 'text-[20px]'}`}>{tip.title}</h3>
        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-500">{tip.text}</p>
        {link && (
          <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-brand-600">
            {tip.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        )}
      </div>
    </Wrap>
  );
}
