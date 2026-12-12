'use strict';
const InterviewSession = require('../models/InterviewSession');
const { generateJson } = require('./aiService');
const { json, zod } = require('../schemas/aiSchemas');
const questionsPrompt = require('../prompts/interviewQuestions');
const evaluationPrompt = require('../prompts/answerEvaluation');
const summaryPrompt = require('../prompts/interviewSummary');
const AppError = require('../utils/AppError');

const avg = (nums) => (nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null);

function serialize(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(o._id),
    role: o.role,
    config: o.config,
    status: o.status,
    questions: (o.questions || []).map((q) => ({
      text: q.text,
      category: q.category,
      focus: q.focus,
      answer: q.answer,
      feedback: q.feedback,
      answeredAt: q.answeredAt,
    })),
    finalScore: o.finalScore,
    summary: o.summary,
    createdAt: o.createdAt,
    completedAt: o.completedAt,
  };
}

async function findOwned(userId, id) {
  const session = await InterviewSession.findOne({ _id: id, user: userId });
  if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview not found');
  return session;
}

async function createInterview(userId, config) {
  const { role, jobDescription, experienceLevel, interviewType, difficulty, questionCount } = config;
  const result = await generateJson({
    task: 'interview-questions',
    systemInstruction: questionsPrompt.systemInstruction,
    prompt: questionsPrompt.buildPrompt(config),
    jsonSchema: json.interviewQuestions,
    zodSchema: zod.interviewQuestions,
    maxOutputTokens: 4096,
    temperature: 0.8,
  });

  // De-duplicate and enforce the requested count.
  const seen = new Set();
  const questions = result.questions.filter((q) => {
    const key = q.text.toLowerCase().replace(/\W+/g, ' ').trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (questions.length < Math.min(3, questionCount)) {
    throw new AppError(502, 'AI_BAD_RESPONSE', 'The AI did not generate enough questions. Please try again');
  }

  const session = await InterviewSession.create({
    user: userId,
    role,
    config: { jobDescription, experienceLevel, interviewType, difficulty, questionCount: Math.min(questionCount, questions.length) },
    questions: questions.slice(0, questionCount),
  });
  return serialize(session);
}

async function submitAnswer(userId, id, { questionIndex, answer }) {
  const session = await findOwned(userId, id);
  if (session.status === 'completed') throw new AppError(409, 'INTERVIEW_COMPLETED', 'This interview is already completed');
  const question = session.questions[questionIndex];
  if (!question) throw new AppError(400, 'INVALID_QUESTION', 'Question does not exist');

  const feedback = await generateJson({
    task: 'answer-evaluation',
    systemInstruction: evaluationPrompt.systemInstruction,
    prompt: evaluationPrompt.buildPrompt({
      role: session.role,
      experienceLevel: session.config.experienceLevel,
      difficulty: session.config.difficulty,
      question,
      answer,
    }),
    jsonSchema: json.answerEvaluation,
    zodSchema: zod.answerEvaluation,
    maxOutputTokens: 4096,
    temperature: 0.3,
  });

  question.answer = answer;
  question.feedback = feedback;
  question.answeredAt = new Date();
  session.markModified('questions');
  await session.save();
  return { questionIndex, feedback, interview: serialize(session) };
}

function computeBreakdown(questions) {
  const answered = questions.filter((q) => q.answer && q.feedback);
  const pick = (k) => answered.map((q) => q.feedback[k]).filter((n) => typeof n === 'number');
  return {
    answered: answered.length,
    total: questions.length,
    relevance: avg(pick('relevance')),
    clarity: avg(pick('clarity')),
    technicalCorrectness: avg(pick('technicalCorrectness')),
    communication: avg(pick('communication')),
    perQuestion: questions.map((q, i) => ({ index: i, category: q.category, score: q.feedback ? q.feedback.score : null })),
  };
}

async function completeInterview(userId, id) {
  const session = await findOwned(userId, id);
  if (session.status === 'completed') return serialize(session);
  const answeredCount = session.questions.filter((q) => q.answer && q.feedback).length;
  if (!answeredCount) throw new AppError(400, 'NO_ANSWERS', 'Answer at least one question before finishing the interview');

  // Overall score is computed from real per-question scores (unanswered = 0), not invented by the AI.
  const averageScore = Math.round(session.questions.reduce((s, q) => s + (q.feedback ? q.feedback.score : 0), 0) / session.questions.length);

  const narrative = await generateJson({
    task: 'interview-summary',
    systemInstruction: summaryPrompt.systemInstruction,
    prompt: summaryPrompt.buildPrompt({ role: session.role, config: session.config, questions: session.questions, averageScore }),
    jsonSchema: json.interviewSummary,
    zodSchema: zod.interviewSummary,
    maxOutputTokens: 4096,
    temperature: 0.4,
  });

  session.finalScore = averageScore;
  session.summary = { ...narrative, breakdown: computeBreakdown(session.questions) };
  session.status = 'completed';
  session.completedAt = new Date();
  await session.save();
  return serialize(session);
}

async function listInterviews(userId, { limit = 50 } = {}) {
  const docs = await InterviewSession.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 100))
    .select('role config.interviewType config.difficulty config.experienceLevel config.questionCount status finalScore summary.summary summary.readinessLevel questions.answer createdAt completedAt')
    .lean();
  return docs.map((d) => ({
    id: String(d._id),
    role: d.role,
    interviewType: d.config?.interviewType,
    difficulty: d.config?.difficulty,
    experienceLevel: d.config?.experienceLevel,
    questionCount: d.config?.questionCount,
    answeredCount: (d.questions || []).filter((q) => q.answer).length,
    status: d.status,
    finalScore: d.finalScore,
    readinessLevel: d.summary?.readinessLevel || null,
    feedbackSummary: d.summary?.summary || null,
    createdAt: d.createdAt,
    completedAt: d.completedAt,
  }));
}

async function getInterview(userId, id) {
  return serialize(await findOwned(userId, id));
}

async function deleteInterview(userId, id) {
  const res = await InterviewSession.deleteOne({ _id: id, user: userId });
  if (!res.deletedCount) throw new AppError(404, 'NOT_FOUND', 'Interview not found');
}

module.exports = { createInterview, submitAnswer, completeInterview, listInterviews, getInterview, deleteInterview, computeBreakdown };
