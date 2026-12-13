import { ArrowRight, AlertTriangle } from 'lucide-react';
import { SectionTitle } from '../ui/Card';
import { ScoreRing, Badge } from '../ui/Score';
import { scoreTone } from '../../utils/format';

const PRIORITY = { high: 'red', medium: 'amber', low: 'slate' };

function Chips({ items, empty, kind = 'chip' }) {
  if (!items?.length) return <p className="text-[13px] text-slate-500">{empty}</p>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <li key={s} className={kind}>
          {s}
        </li>
      ))}
    </ul>
  );
}

function Bullets({ items }) {
  return (
    <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-700">
      {items.map((s, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden />
          <span>{s}</span>
        </li>
      ))}
    </ul>
  );
}

/** Resume analysis report rendered from the validated AI result. */
export default function AnalysisReport({ result, fileName }) {
  const r = result;
  const sections = [
    ['ATS compatibility', r.atsCompatibility, r.atsCompatibility.issues],
    ['Structure', r.structure, r.structure.suggestions],
    ['Skills', r.skills, null],
    ['Experience', r.experience, r.experience.suggestions],
    ['Education', r.education, r.education.suggestions],
    ['Formatting', r.formatting, r.formatting.suggestions],
  ];
  const withSuggestions = sections.filter(([, , list]) => list?.length);
  const tone = scoreTone(r.overallScore);
  const strongest = [...sections].sort((a, b) => b[1].score - a[1].score)[0];
  const weakest = [...sections].sort((a, b) => a[1].score - b[1].score)[0];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Masthead: score + summary, then section scores in one panel */}
      <section className="surface overflow-hidden" aria-label="Score summary">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10">
          <ScoreRing score={r.overallScore} size={164} stroke={10} label="Overall score" sublabel={tone.label} />
          <div className="min-w-0 self-center">
            {fileName && <p className="eyebrow mb-3">{fileName}</p>}
            <p className="display text-[22px] leading-snug sm:text-[24px]">{r.summary}</p>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[13px]">
              <div>
                <dt className="text-slate-500">Strongest section</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {strongest[0]} <span className={`tabular ${scoreTone(strongest[1].score).text}`}>· {strongest[1].score}</span>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Needs most attention</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {weakest[0]} <span className={`tabular ${scoreTone(weakest[1].score).text}`}>· {weakest[1].score}</span>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Recommendations</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{r.recommendations.length}</dd>
              </div>
            </dl>
          </div>
        </div>
        <dl className="grid gap-px border-t border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(([label, d]) => {
            const t = scoreTone(d.score);
            return (
              <div key={label} className="bg-slate-50 px-6 py-5">
                <dt className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium text-slate-700">{label}</span>
                  <span className={`display-num text-[24px] leading-none ${t.text}`}>{d.score}</span>
                </dt>
                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-slate-200/70" aria-hidden>
                  <div className="h-full rounded-full" style={{ width: `${d.score}%`, background: t.hex }} />
                </div>
                <dd className="mt-3 text-[12.5px] leading-relaxed text-slate-500">{d.assessment}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Plan + skills */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        <section aria-labelledby="rec-h" className="min-w-0">
          <SectionTitle id="rec-h">Recommendations, by impact</SectionTitle>
          <ol className="divide-y divide-slate-200 border-b border-slate-200">
            {r.recommendations.map((rec, i) => (
              <li key={i} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 py-5 first:pt-2">
                <span className="display-num text-[24px] leading-none text-slate-300">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-semibold text-slate-900">{rec.title}</p>
                    <Badge tone={PRIORITY[rec.priority]}>{rec.priority} priority</Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{rec.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside aria-labelledby="skills-h" className="min-w-0">
          <SectionTitle id="skills-h">Skills profile</SectionTitle>
          <div className="surface-tint divide-y divide-slate-200">
            <div className="p-5">
              <p className="mb-2.5 text-[12.5px] font-medium text-slate-600">Technical skills shown</p>
              <Chips items={r.skills.technicalSkills} empty="None identified" kind="chip-good" />
            </div>
            <div className="p-5">
              <p className="mb-2.5 text-[12.5px] font-medium text-slate-600">Soft skills evidenced</p>
              <Chips items={r.skills.softSkills} empty="None clearly evidenced yet" />
            </div>
            <div className="p-5">
              <p className="mb-2.5 text-[12.5px] font-medium text-slate-600">Commonly expected, not found</p>
              <Chips items={r.skills.gaps} empty="No obvious gaps" kind="chip-gap" />
            </div>
            <div className="p-5">
              <p className="mb-2.5 text-[12.5px] font-medium text-slate-600">Missing information</p>
              {r.missingInformation?.length ? <Bullets items={r.missingInformation} /> : <p className="text-[13px] text-slate-500">Your resume covers the essentials.</p>}
            </div>
            <p className="p-5 text-[12.5px] leading-relaxed text-slate-500">{r.skills.assessment}</p>
          </div>
        </aside>
      </div>

      {/* Bullet rewrites: before → after */}
      {r.weakBulletPoints.length > 0 && (
        <section aria-labelledby="bul-h">
          <SectionTitle id="bul-h">Bullet points, rewritten</SectionTitle>
          <div className="surface divide-y divide-slate-100">
            {r.weakBulletPoints.map((b, i) => (
              <div key={i} className="grid gap-4 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] md:items-start md:gap-5">
                <div>
                  <p className="eyebrow mb-2">Before</p>
                  <p className="text-[14px] leading-relaxed text-slate-500 line-through decoration-slate-300">{b.original}</p>
                  <p className="mt-2.5 flex items-start gap-1.5 text-[12.5px] text-amber-800">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {b.issue}
                  </p>
                </div>
                <ArrowRight className="hidden h-5 w-5 self-center text-slate-300 md:block" aria-hidden />
                <div className="rounded-[10px] bg-emerald-50/60 p-4 ring-1 ring-inset ring-emerald-200/60">
                  <p className="eyebrow mb-2 !text-emerald-700">After</p>
                  <p className="text-[14px] leading-relaxed text-slate-900">{b.improved}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-slate-500">Rewrites keep your facts. Replace any [placeholders] with your real numbers.</p>
        </section>
      )}

      {/* Section suggestions */}
      {withSuggestions.length > 0 && (
        <section aria-labelledby="sug-h">
          <SectionTitle id="sug-h">Suggestions by section</SectionTitle>
          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {withSuggestions.map(([label, d, list]) => (
              <div key={label} className="grid gap-3 py-5 first:pt-2 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8">
                <p className="flex items-baseline gap-2 text-[14px] font-medium text-slate-900">
                  {label} <span className={`tabular text-[12.5px] ${scoreTone(d.score).text}`}>{d.score}</span>
                </p>
                <Bullets items={list} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
