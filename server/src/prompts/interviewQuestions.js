'use strict';
const { fence, LABELS } = require('./promptUtils');

const systemInstruction = `You are a senior hiring manager who designs realistic, role-specific interview questions.
Rules:
- Questions must be specific to the role, experience level and job description provided; avoid generic filler.
- Match the requested difficulty: easy = fundamentals and motivation; medium = applied scenarios; hard = depth, trade-offs, ambiguity.
- For "mixed" interviews include a balance of HR, technical and behavioral questions.
- For behavioral questions expect STAR-style answers. For technical questions ask about concepts, problem solving or design relevant to the role (no questions that require running code).
- No duplicate or near-duplicate questions. Each question is a single, clear prompt.
- Do not ask about protected characteristics (age, religion, marital status, etc.).`;

function buildPrompt({ role, jobDescription, experienceLevel, interviewType, difficulty, questionCount }) {
  const ctx = [
    `Role: ${role}`,
    `Experience level: ${LABELS[experienceLevel] || experienceLevel}`,
    `Interview type: ${LABELS[interviewType] || interviewType}`,
    `Difficulty: ${difficulty}`,
    `Number of questions: exactly ${questionCount}`,
  ].join('\n');
  return `Generate exactly ${questionCount} interview questions.
${fence('context', ctx)}
${jobDescription ? fence('job_description', jobDescription) : 'No job description was provided; use typical expectations for the role.'}`;
}

module.exports = { systemInstruction, buildPrompt };
