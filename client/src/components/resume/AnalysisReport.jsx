import { ShieldCheck, LayoutList, Cpu, Briefcase, GraduationCap, Type, AlertCircle, PencilLine, ListChecks, ArrowRight } from 'lucide-react';
import { Card, CardHeader, SectionLabel } from '../ui/Card';
import { ScoreRing, ScoreBar, Badge } from '../ui/Score';
import { scoreTone } from '../../utils/format';

const PRIORITY_TONE = { high: 'red', medium: 'amber', low: 'slate' };

function Bullets({ items, empty = 'Nothing to flag here.' }) {
  if (!items?.length) return <p className="text-[13px] text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((s, i) => (
        <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-300">
          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-brand-400" />
          <span>{s}</span>
        </li>
      ))}
    </ul>
  );
}

function Section({ icon, tone, title, data, children, empty }) {
  return (
    <Card>
      <CardHeader icon={icon} tone={tone} title={title} action={<span className={`tabular text-sm font-semibold ${scoreTone(data.score).text}`}>{data.score}</span>} />
      <div className="mb-4 h-1 overflow-hidden rounded-full bg-white/[0.05]">
        <div className="h-full rounded-full" style={{ width: `${data.score}%`, background: scoreTone(data.score).hex }} />
      </div>
      <p className="mb-4 text-[13.5px] leading-relaxed text-slate-300">{data.assessment}</p>
      {children}
      {data.suggestions && <Bullets items={data.suggestions} empty={empty || 'No changes suggested.'} />}
      {data.issues && <Bullets items={data.issues} empty={empty} />}
    </Card>
  );
}

export default function AnalysisReport({ result }) {
  const r = result;
  const tone = scoreTone(r.overallScore);
  return (
    <div className="space-y-5 animate-slide-up">
      {/* Summary */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl" style={{ background: tone.hex, opacity: 0.08 }} />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <ScoreRing score={r.overallScore} size={152} stroke={10} label="Overall" sublabel={tone.label} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow mb-1.5">Resume quality report</p>
            <p className="text-[14.5px] leading-relaxed text-slate-200">{r.summary}</p>
            <div className="mt-5 grid gap-x-6 gap-y-3.5 sm:grid-cols-3">
              <ScoreBar label="ATS" score={r.atsCompatibility.score} />
              <ScoreBar label="Structure" score={r.structure.score} />
              <ScoreBar label="Skills" score={r.skills.score} />
              <ScoreBar label="Experience" score={r.experience.score} />
              <ScoreBar label="Education" score={r.education.score} />
              <ScoreBar label="Formatting" score={r.formatting.score} />
            </div>
          </div>
        </div>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader icon={ListChecks} title="Improvement recommendations" subtitle="Ordered by impact — start at the top" />
        <ol className="grid gap-2.5 md:grid-cols-2">
          {r.recommendations.map((rec, i) => (
            <li key={i} className="flex gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/15 text-[11px] font-semibold text-brand-200">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-slate-100">{rec.title}</p>
                  <Badge tone={PRIORITY_TONE[rec.priority]}>{rec.priority}</Badge>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{rec.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader icon={Cpu} tone="sky" title="Skills analysis" action={<span className={`tabular text-sm font-semibold ${scoreTone(r.skills.score).text}`}>{r.skills.score}</span>} />
        <p className="mb-5 text-[13.5px] leading-relaxed text-slate-300">{r.skills.assessment}</p>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Technical skills found', r.skills.technicalSkills, 'indigo'],
            ['Soft skills evidenced', r.skills.softSkills, 'green'],
            ['Missing keywords', r.skills.gaps, 'amber'],
          ].map(([label, items, t]) => (
            <div key={label} className="rounded-xl border border-white/[0.05] bg-white/[0.015] p-4">
              <SectionLabel>{label}</SectionLabel>
              {items.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {items.map((s) => (
                    <Badge key={s} tone={t}>
                      {s}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-slate-500">None identified</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section icon={ShieldCheck} tone="green" title="ATS compatibility" data={r.atsCompatibility} empty="No ATS issues detected." />
        <Section icon={LayoutList} title="Structure" data={r.structure} />
        <Section icon={Briefcase} title="Experience" data={r.experience} />
        <Section icon={GraduationCap} title="Education" data={r.education} />
        <Section icon={Type} title="Formatting & readability" data={r.formatting} />
        <Card>
          <CardHeader icon={AlertCircle} tone="amber" title="Missing important information" />
          <Bullets items={r.missingInformation} empty="Your resume covers the essentials." />
        </Card>
      </div>

      {r.weakBulletPoints.length > 0 && (
        <Card>
          <CardHeader icon={PencilLine} title="Weak or vague bullet points" subtitle="Rewrites keep your facts — replace [placeholders] with real numbers" />
          <div className="space-y-3">
            {r.weakBulletPoints.map((b, i) => (
              <div key={i} className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
                <div className="rounded-xl border border-rose-400/15 bg-rose-500/[0.04] p-4">
                  <SectionLabel className="!text-rose-300/80">Original</SectionLabel>
                  <p className="text-[13.5px] text-slate-300">{b.original}</p>
                  <p className="mt-2 text-xs text-slate-500">Issue: {b.issue}</p>
                </div>
                <ArrowRight className="hidden h-4 w-4 self-center text-slate-600 md:block" aria-hidden />
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.04] p-4">
                  <SectionLabel className="!text-emerald-300/80">Suggested</SectionLabel>
                  <p className="text-[13.5px] text-slate-200">{b.improved}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
