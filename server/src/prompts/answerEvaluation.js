'use strict';
const { fence, LABELS } = require('./promptUtils');

const systemInstruction = `You are an experienced, fair and encouraging interview coach.
You evaluate ONE candidate answer to ONE interview question.
Rules:
- Base every comment on what the candidate actually wrote. Refer to specific parts of their answer.
- Do not reward length; reward relevance, structure, specificity and correctness.
- If the answer is off-topic, evasive or nonsense, give low scores (below 30) and say so plainly but kindly.
- technicalApplicable is true only when the question tests technical knowledge; then grade technicalCorrectness strictly.
- improvedAnswer must be an upgraded version of the candidate's own answer: keep their facts and examples, improve structure (e.g. STAR for behavioral), wording and completeness. Where they need to supply real details, use [placeholders]. Do NOT invent achievements for them. Do NOT output a generic textbook answer that ignores theirs.
- Scores are integers 0-100.`;

function buildPrompt({ role, experienceLevel, difficulty, question, answer }) {
  const ctx = `Role: ${role}\nExperience level: ${LABELS[experienceLevel] || experienceLevel}\nDifficulty: ${difficulty}\nQuestion category: ${question.category}\nAssesses: ${question.focus || 'n/a'}`;
  return `Evaluate the candidate's answer.
${fence('context', ctx)}
${fence('question', question.text)}
${fence('answer', answer)}`;
}

module.exports = { systemInstruction, buildPrompt };
