'use strict';
const mongoose = require('mongoose');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const InterviewSession = require('../models/InterviewSession');

/** Builds the dashboard ONLY from the authenticated user's real records. */
async function getDashboard(userId) {
  const uid = new mongoose.Types.ObjectId(userId);
  const [analyses, interviews, latestAnalysis, latestInterview] = await Promise.all([
    ResumeAnalysis.find({ user: uid }).sort({ createdAt: -1 }).limit(20).select('kind fileName targetRole company score createdAt').lean(),
    InterviewSession.find({ user: uid }).sort({ createdAt: -1 }).limit(20).select('role config.interviewType status finalScore createdAt completedAt').lean(),
    ResumeAnalysis.findOne({ user: uid, kind: 'analysis' }).sort({ createdAt: -1 }).select('result.recommendations score createdAt').lean(),
    InterviewSession.findOne({ user: uid, status: 'completed' }).sort({ completedAt: -1 }).select('role summary.recommendations summary.topicsToStudy finalScore').lean(),
  ]);

  const resumeScores = analyses
    .filter((a) => a.kind === 'analysis')
    .map((a) => ({ id: String(a._id), score: a.score, date: a.createdAt, label: a.fileName }))
    .reverse();
  const matchScores = analyses
    .filter((a) => a.kind === 'tailor')
    .map((a) => ({ id: String(a._id), score: a.score, date: a.createdAt, label: a.targetRole || a.company || a.fileName }))
    .reverse();
  const interviewScores = interviews
    .filter((i) => i.status === 'completed' && typeof i.finalScore === 'number')
    .map((i) => ({ id: String(i._id), score: i.finalScore, date: i.completedAt || i.createdAt, label: i.role }))
    .reverse();

  const activity = [
    ...analyses.map((a) => ({
      id: String(a._id),
      type: a.kind === 'analysis' ? 'resume_analysis' : 'resume_tailor',
      title: a.kind === 'analysis' ? `Analyzed ${a.fileName}` : `Tailored resume${a.targetRole ? ` for ${a.targetRole}` : ''}${a.company ? ` at ${a.company}` : ''}`,
      score: a.score,
      date: a.createdAt,
    })),
    ...interviews.map((i) => ({
      id: String(i._id),
      type: 'interview',
      title: `${i.status === 'completed' ? 'Completed' : 'Started'} ${i.config?.interviewType || ''} interview: ${i.role}`,
      score: i.finalScore,
      status: i.status,
      date: i.completedAt || i.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  const recommendations = [];
  (latestAnalysis?.result?.recommendations || [])
    .filter((r) => r.priority === 'high')
    .slice(0, 3)
    .forEach((r) => recommendations.push({ source: 'resume', text: r.title, detail: r.detail }));
  (latestInterview?.summary?.recommendations || []).slice(0, 3).forEach((r) => recommendations.push({ source: 'interview', text: r }));

  const avgOf = (arr) => (arr.length ? Math.round(arr.reduce((s, x) => s + x.score, 0) / arr.length) : null);

  return {
    stats: {
      resumeAnalyses: resumeScores.length,
      tailoredResumes: matchScores.length,
      interviewsCompleted: interviewScores.length,
      interviewsInProgress: interviews.filter((i) => i.status === 'in_progress').length,
      latestResumeScore: resumeScores.length ? resumeScores[resumeScores.length - 1].score : null,
      averageInterviewScore: avgOf(interviewScores),
    },
    resumeScores,
    matchScores,
    interviewScores,
    activity,
    recommendations,
    topicsToStudy: latestInterview?.summary?.topicsToStudy?.slice(0, 6) || [],
  };
}

module.exports = { getDashboard };
