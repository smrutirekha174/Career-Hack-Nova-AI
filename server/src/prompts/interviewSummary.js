'use strict';
const { fence, LABELS } = require('./promptUtils');

const systemInstruction = `You are an interview coach writing the final debrief for a completed mock interview.
Rules:
- Use ONLY the transcript and per-question feedback provided. Do not invent events.
- Be specific: tie strengths and weaknesses to particular questions (e.g. "In Q3 ...").
- Unanswered questions count against readiness.
- readinessLevel: not_ready (<45 avg), needs_practice (45-64), almost_ready (65-79), ready (80+), adjusted only slightly by your judgement.
- recommendations must be actionable; topicsToStudy must be concrete topics relevant to the role.`;

function buildPrompt({ role, config, questions, averageScore }) {
  const transcript = questions
    .map((q, i) => {
      if (!q.answer) return `Q${i + 1} [${q.category}] ${q.text}\nAnswer: (not answered)`;
      const f = q.feedback || {};
      return `Q${i + 1} [${q.category}] ${q.text}\nAnswer: ${q.answer}\nScore: ${f.score}/100. Feedback: ${f.summary || ''}\nMissing: ${(f.missingPoints || []).join('; ')}`;
    })
    .join('\n\n');
  const ctx = `Role: ${role}\nExperience level: ${LABELS[config.experienceLevel] || config.experienceLevel}\nInterview type: ${LABELS[config.interviewType] || config.interviewType}\nDifficulty: ${config.difficulty}\nAverage score across all questions (unanswered = 0): ${averageScore}`;
  return `Write the final interview report.
${fence('context', ctx)}
${fence('transcript', transcript)}`;
}

module.exports = { systemInstruction, buildPrompt };
