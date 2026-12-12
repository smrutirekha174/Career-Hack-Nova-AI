'use strict';
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { generateJson } = require('./aiService');
const { json, zod } = require('../schemas/aiSchemas');
const analysisPrompt = require('../prompts/resumeAnalysis');
const tailorPrompt = require('../prompts/resumeTailor');
const AppError = require('../utils/AppError');

async function analyzeResume(userId, { resumeText, fileName }) {
  const result = await generateJson({
    task: 'resume-analysis',
    systemInstruction: analysisPrompt.systemInstruction,
    prompt: analysisPrompt.buildPrompt({ resumeText }),
    jsonSchema: json.resumeAnalysis,
    zodSchema: zod.resumeAnalysis,
    maxOutputTokens: 8192,
    temperature: 0.3,
  });

  const doc = await ResumeAnalysis.create({ user: userId, kind: 'analysis', fileName, score: result.overallScore, result });
  return serialize(doc);
}

async function tailorResume(userId, { resumeText, jobDescription, targetRole, company, fileName }) {
  const result = await generateJson({
    task: 'resume-tailor',
    systemInstruction: tailorPrompt.systemInstruction,
    prompt: tailorPrompt.buildPrompt({ resumeText, jobDescription, targetRole, company }),
    jsonSchema: json.resumeTailor,
    zodSchema: zod.resumeTailor,
    maxOutputTokens: 12000,
    temperature: 0.3,
  });

  const doc = await ResumeAnalysis.create({
    user: userId,
    kind: 'tailor',
    fileName,
    targetRole,
    company,
    score: result.matchScore,
    result,
  });
  return serialize(doc);
}

function serialize(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(o._id),
    kind: o.kind,
    fileName: o.fileName,
    targetRole: o.targetRole,
    company: o.company,
    score: o.score,
    result: o.result,
    createdAt: o.createdAt,
  };
}

async function listAnalyses(userId, { kind, limit = 50 } = {}) {
  const filter = { user: userId };
  if (kind === 'analysis' || kind === 'tailor') filter.kind = kind;
  const docs = await ResumeAnalysis.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 100))
    .select('kind fileName targetRole company score createdAt')
    .lean();
  return docs.map((d) => ({ id: String(d._id), kind: d.kind, fileName: d.fileName, targetRole: d.targetRole, company: d.company, score: d.score, createdAt: d.createdAt }));
}

async function getAnalysis(userId, id) {
  const doc = await ResumeAnalysis.findOne({ _id: id, user: userId }).lean();
  if (!doc) throw new AppError(404, 'NOT_FOUND', 'Record not found');
  return serialize(doc);
}

async function deleteAnalysis(userId, id) {
  const res = await ResumeAnalysis.deleteOne({ _id: id, user: userId });
  if (!res.deletedCount) throw new AppError(404, 'NOT_FOUND', 'Record not found');
}

module.exports = { analyzeResume, tailorResume, listAnalyses, getAnalysis, deleteAnalysis };
