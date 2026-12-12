'use strict';
const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    score: Number,
    relevance: Number,
    clarity: Number,
    technicalCorrectness: { type: Number, default: null },
    communication: Number,
    summary: String,
    strengths: [String],
    missingPoints: [String],
    improvements: [String],
    improvedAnswer: String,
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    category: { type: String, default: 'general' },
    focus: { type: String, default: '' },
    answer: { type: String, default: '' },
    feedback: { type: feedbackSchema, default: null },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true, maxlength: 100 },
    config: {
      jobDescription: { type: String, default: '' },
      experienceLevel: { type: String, required: true },
      interviewType: { type: String, required: true },
      difficulty: { type: String, required: true },
      questionCount: { type: Number, required: true },
    },
    questions: { type: [questionSchema], default: [] },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    finalScore: { type: Number, default: null },
    summary: { type: mongoose.Schema.Types.Mixed, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.models.InterviewSession || mongoose.model('InterviewSession', interviewSessionSchema);
