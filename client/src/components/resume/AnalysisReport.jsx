import { Card, CardHeader } from '../ui/Card';
import { ScoreRing } from '../ui/Score';
import { scoreTone } from '../../utils/format';

const PRIORITY = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-zinc-500' };

function Bullets({ items, empty }) {
  if (!items?.length) return <p className="text-[13px] text-zinc-500">{empty}</p>;
  return (
    <ul className="list-disc space-y-1 pl-4 text-[13.5px] leading-relaxed text-zinc-300 marker:text-zinc-600">
      {items.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ul>
  );
}

function Chips({ items, empty }) {
  if (!items?.length) return <p className="text-[13px] text-zinc-500">{empty}</p>;
  return (
    <p className="text-[13.5px] leading-relaxed text-zinc-300">
      {items.join(', ')}
    </p>
  );
}

/** Resume analysis report rendered from the validated AI result. */
export default function AnalysisReport({ result }) {
  const r = result;
  const sections = [
    ['ATS compatibility', r.atsCompatibility, r.atsCompatibility.issues],
    ['Structure', r.structure, r.structure.suggestions],
    ['Skills', r.skills, null],
    ['Experience', r.experience, r.experience.suggestions],
    ['Education', r.education, r.education.suggestions],
    ['Formatting & readability', r.formatting, r.formatting.suggestions],
  ];
  const withSuggestions = sections.filter(([, , list]) => list?.length);

  return (
    <div className="space-y-6">
      {/* Summary + section scores */}
      <Card className="!p-0">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
          <ScoreRing score={r.overallScore} size={140} label="Overall score" sublabel={scoreTone(r.overallScore).label} />
          <p className="max-w-2xl text-[14px] leading-relaxed text-zinc-300 sm:border-l sm:border-white/[0.06] sm:pl-5">{r.summary}</p>
        </div>
        <div className="overflow-x-auto border-t border-white/[0.06]">
          <table className="w-full min-w-[520px] table-fixed text-left text-[13px]">
            <thead className="text-[12px] text-zinc-500">
              <tr>
                <th className="w-[200px] px-5 py-2 font-normal">Section</th>
                <th className="w-[130px] px-2 py-2 font-normal">Score</th>
                <th className="px-5 py-2 font-normal">Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] border-t border-white/[0.06]">
              {sections.map(([label, d]) => (
                <tr key={label} className="align-top">
                  <td className="whitespace-nowrap px-5 py-3 text-zinc-200">{label}</td>
                  <td className="px-2 py-3">
                    <div className="flex w-24 items-center gap-2">
                      <span className={`tabular w-6 font-medium ${scoreTone(d.score).text}`}>{d.score}</span>
                      <span className="h-1 flex-1 rounded-full bg-white/[0.06]">
                        <span className="block h-full rounded-full" style={{ width: `${d.score}%`, background: scoreTone(d.score).hex }} />
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 leading-relaxed text-zinc-400">{d.assessment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader title="Recommendations" subtitle="Ordered by impact" />
        <ol className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
          {r.recommendations.map((rec, i) => (
            <li key={i} className="grid grid-cols-[24px_1fr] gap-x-3 py-3">
              <span className="tabular pt-px text-[13px] text-zinc-600">{i + 1}.</span>
              <div>
                <p className="text-[13.5px] font-medium text-zinc-100">
                  {rec.title} <span className={`ml-1 text-[12px] font-normal ${PRIORITY[rec.priority]}`}>{rec.priority} priority</span>
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-zinc-400">{rec.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {/* Strengths vs gaps */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="What your resume shows" />
          <dl className="space-y-4">
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Technical skills</dt>
              <dd>
                <Chips items={r.skills.technicalSkills} empty="None identified" />
              </dd>
            </div>
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Soft skills evidenced</dt>
              <dd>
                <Chips items={r.skills.softSkills} empty="None identified" />
              </dd>
            </div>
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Skills assessment</dt>
              <dd className="text-[13.5px] leading-relaxed text-zinc-400">{r.skills.assessment}</dd>
            </div>
          </dl>
        </Card>
        <Card>
          <CardHeader title="What’s missing" />
          <dl className="space-y-4">
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Commonly expected skills not found</dt>
              <dd>
                <Chips items={r.skills.gaps} empty="No obvious gaps" />
              </dd>
            </div>
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Missing information</dt>
              <dd>
                <Bullets items={r.missingInformation} empty="Your resume covers the essentials." />
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Suggestions by section */}
      {withSuggestions.length > 0 && (
        <Card>
          <CardHeader title="Suggestions by section" />
          <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
            {withSuggestions.map(([label, , list]) => (
              <div key={label} className="grid gap-2 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-6">
                <p className="text-[13.5px] text-zinc-200">{label}</p>
                <Bullets items={list} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Bullet rewrites */}
      {r.weakBulletPoints.length > 0 && (
        <Card className="!p-0">
          <div className="px-5 pb-3 pt-4">
            <h3 className="text-[14px] font-semibold">Weak bullet points</h3>
            <p className="mt-0.5 text-[13px] text-zinc-500">Rewrites keep your facts. Replace [placeholders] with real numbers.</p>
          </div>
          <div className="divide-y divide-white/[0.05] border-t border-white/[0.06]">
            {r.weakBulletPoints.map((b, i) => (
              <div key={i} className="grid gap-3 px-5 py-3.5 md:grid-cols-2 md:gap-6">
                <div>
                  <p className="mb-1 text-[12px] text-zinc-500">Original</p>
                  <p className="text-[13.5px] text-zinc-400 line-through decoration-zinc-700">{b.original}</p>
                  <p className="mt-1.5 text-[12.5px] text-amber-400/90">{b.issue}</p>
                </div>
                <div>
                  <p className="mb-1 text-[12px] text-zinc-500">Suggested</p>
                  <p className="text-[13.5px] text-zinc-100">{b.improved}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
