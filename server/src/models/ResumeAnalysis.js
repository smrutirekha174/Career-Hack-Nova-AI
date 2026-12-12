'use strict';
const mongoose = require('mongoose');

/**
 * Stores the result of a resume analysis OR a tailoring run.
 * The uploaded file itself is never stored.
 */
const resumeAnalysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['analysis', 'tailor'], required: true },
    fileName: { type: String, maxlength: 200, default: 'resume' },
    targetRole: { type: String, maxlength: 100, default: '' },
    company: { type: String, maxlength: 100, default: '' },
    score: { type: Number, min: 0, max: 100, required: true },
    result: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

resumeAnalysisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.models.ResumeAnalysis || mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
