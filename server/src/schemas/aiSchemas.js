'use strict';
/**
 * Output contracts for every AI task.
 *  - `json.*`  = JSON Schema sent to Gemini (responseJsonSchema) so the model returns structured JSON.
 *  - `zod.*`   = strict server-side validation of whatever the model actually returned.
 * AI output is NEVER returned to the client unless it passes the zod schema.
 */
const { z } = require('zod');

// ---------- JSON-schema builders (Gemini-friendly subset) ----------
const str = (description) => ({ type: 'string', ...(description ? { description } : {}) });
const int = (description) => ({ type: 'integer', minimum: 0, maximum: 100, ...(description ? { description } : {}) });
const bool = (description) => ({ type: 'boolean', ...(description ? { description } : {}) });
const arr = (items, maxItems, description) => ({ type: 'array', items, ...(maxItems ? { maxItems } : {}), ...(description ? { description } : {}) });
const obj = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required });
const strEnum = (values, description) => ({ type: 'string', enum: values, ...(description ? { description } : {}) });

// ---------- zod helpers (lenient on shape noise, strict on meaning) ----------
const score = z.coerce.number().finite().transform((n) => Math.max(0, Math.min(100, Math.round(n))));
const text = (max = 2000) => z.string().trim().min(1).transform((s) => s.slice(0, max));
const optText = (max = 2000) => z.string().trim().max(100000).transform((s) => s.slice(0, max)).default('');
const list = (max = 15, itemMax = 500) =>
  z.array(z.string().trim()).default([]).transform((a) => a.filter(Boolean).slice(0, max).map((s) => s.slice(0, itemMax)));

// ======================= 1. Resume analysis =======================
const sectionJson = (extra = {}) =>
  obj({ score: int(), assessment: str('2-4 sentence evaluation grounded in the resume text'), suggestions: arr(str(), 8), ...extra });

const resumeAnalysisJson = obj({
  overallScore: int('Overall resume quality 0-100'),
  summary: str('3-5 sentence executive summary of the resume quality'),
  atsCompatibility: obj({ score: int(), assessment: str(), issues: arr(str(), 10) }),
  structure: sectionJson(),
  skills: obj({
    score: int(),
    assessment: str(),
    technicalSkills: arr(str(), 30, 'Technical skills actually present in the resume'),
    softSkills: arr(str(), 15, 'Soft skills evidenced in the resume'),
    gaps: arr(str(), 10, 'Commonly expected skills for the candidate\'s apparent field that are absent'),
  }),
  experience: sectionJson(),
  education: sectionJson(),
  formatting: sectionJson(),
  missingInformation: arr(str(), 10),
  weakBulletPoints: arr(obj({ original: str('Exact bullet from resume'), issue: str(), improved: str('Rewrite using ONLY facts present in the original') }), 8),
  recommendations: arr(obj({ priority: strEnum(['high', 'medium', 'low']), title: str(), detail: str() }), 10),
});

const sectionZod = z.object({ score, assessment: text(), suggestions: list(8) });

const resumeAnalysisZod = z.object({
  overallScore: score,
  summary: text(1500),
  atsCompatibility: z.object({ score, assessment: text(), issues: list(10) }),
  structure: sectionZod,
  skills: z.object({ score, assessment: text(), technicalSkills: list(30, 80), softSkills: list(15, 80), gaps: list(10, 120) }),
  experience: sectionZod,
  education: sectionZod,
  formatting: sectionZod,
  missingInformation: list(10),
  weakBulletPoints: z
    .array(z.object({ original: text(600), issue: text(500), improved: text(600) }))
    .default([])
    .transform((a) => a.slice(0, 8)),
  recommendations: z
    .array(z.object({ priority: z.enum(['high', 'medium', 'low']).catch('medium'), title: text(150), detail: text(800) }))
    .min(1)
    .transform((a) => a.slice(0, 10)),
});

// ======================= 2. Resume tailoring =======================
const resumeTailorJson = obj({
  matchScore: int('How well the ORIGINAL resume matches the job, 0-100'),
  matchSummary: str(),
  jobKeywords: arr(str(), 25, 'Most important skills/keywords from the job description'),
  matchedKeywords: arr(str(), 25, 'Job keywords genuinely evidenced in the resume'),
  missingKeywords: arr(str(), 25, 'Job keywords NOT evidenced in the resume'),
  tailoredSummary: str('Rewritten professional summary using only facts from the resume'),
  tailoredResume: str('Full tailored resume as plain text. Section headings in UPPERCASE on their own line, bullets start with "- ". No markdown.'),
  keyChanges: arr(obj({ section: str(), change: str(), reason: str() }), 12),
  improvedBullets: arr(obj({ original: str(), improved: str() }), 10),
  suggestionsRequiringVerification: arr(
    obj({ suggestion: str(), reason: str() }),
    10,
    'Things the candidate could add ONLY if true (missing skills/certs/experience). NOT included in tailoredResume.'
  ),
  improvementSuggestions: arr(str(), 10),
});

const resumeTailorZod = z.object({
  matchScore: score,
  matchSummary: text(1500),
  jobKeywords: list(25, 80),
  matchedKeywords: list(25, 80),
  missingKeywords: list(25, 80),
  tailoredSummary: text(1500),
  tailoredResume: z.string().trim().min(100, 'Tailored resume too short').transform((s) => s.slice(0, 25000)),
  keyChanges: z.array(z.object({ section: text(100), change: text(600), reason: text(600) })).default([]).transform((a) => a.slice(0, 12)),
  improvedBullets: z.array(z.object({ original: text(600), improved: text(600) })).default([]).transform((a) => a.slice(0, 10)),
  suggestionsRequiringVerification: z
    .array(z.object({ suggestion: text(500), reason: text(500) }))
    .default([])
    .transform((a) => a.slice(0, 10)),
  improvementSuggestions: list(10),
});

// ======================= 3. Interview questions =======================
const interviewQuestionsJson = obj({
  questions: arr(
    obj({
      text: str('The interview question, phrased as the interviewer would ask it'),
      category: strEnum(['hr', 'technical', 'behavioral', 'situational']),
      focus: str('Skill or competency this question assesses (few words)'),
    }),
    10
  ),
});

const interviewQuestionsZod = z.object({
  questions: z
    .array(
      z.object({
        text: text(600),
        category: z.enum(['hr', 'technical', 'behavioral', 'situational']).catch('behavioral'),
        focus: optText(120),
      })
    )
    .min(1),
});

// ======================= 4. Answer evaluation =======================
const answerEvaluationJson = obj({
  score: int('Overall answer quality'),
  relevance: int(),
  clarity: int(),
  technicalApplicable: bool('true only if the question tests technical knowledge'),
  technicalCorrectness: int('Technical correctness; 0 if not applicable'),
  communication: int(),
  summary: str('2-3 sentences referring to what the candidate actually said'),
  strengths: arr(str(), 5),
  missingPoints: arr(str(), 6),
  improvements: arr(str(), 6),
  improvedAnswer: str('A stronger version of THE CANDIDATE\'S OWN answer, keeping their facts; use [placeholders] for details they must supply'),
});

const answerEvaluationZod = z
  .object({
    score,
    relevance: score,
    clarity: score,
    technicalApplicable: z.boolean().catch(false),
    technicalCorrectness: score.default(0),
    communication: score,
    summary: text(1200),
    strengths: list(5),
    missingPoints: list(6),
    improvements: list(6),
    improvedAnswer: text(4000),
  })
  .transform(({ technicalApplicable, technicalCorrectness, ...rest }) => ({
    ...rest,
    technicalCorrectness: technicalApplicable ? technicalCorrectness : null,
  }));

// ======================= 5. Final interview summary =======================
const READINESS = ['not_ready', 'needs_practice', 'almost_ready', 'ready'];

const interviewSummaryJson = obj({
  readinessLevel: strEnum(READINESS),
  readinessExplanation: str(),
  summary: str('3-5 sentence overall assessment'),
  strengths: arr(str(), 6),
  weaknesses: arr(str(), 6),
  recommendations: arr(str(), 8),
  topicsToStudy: arr(str(), 10),
});

const interviewSummaryZod = z.object({
  readinessLevel: z.enum(READINESS).catch('needs_practice'),
  readinessExplanation: text(1000),
  summary: text(1500),
  strengths: list(6),
  weaknesses: list(6),
  recommendations: list(8),
  topicsToStudy: list(10, 150),
});

module.exports = {
  json: {
    resumeAnalysis: resumeAnalysisJson,
    resumeTailor: resumeTailorJson,
    interviewQuestions: interviewQuestionsJson,
    answerEvaluation: answerEvaluationJson,
    interviewSummary: interviewSummaryJson,
  },
  zod: {
    resumeAnalysis: resumeAnalysisZod,
    resumeTailor: resumeTailorZod,
    interviewQuestions: interviewQuestionsZod,
    answerEvaluation: answerEvaluationZod,
    interviewSummary: interviewSummaryZod,
  },
  READINESS,
};
