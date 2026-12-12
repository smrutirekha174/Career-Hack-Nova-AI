'use strict';
const { z } = require('zod');
const mongoose = require('mongoose');

const trimmed = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const objectId = z.string().refine((v) => mongoose.isValidObjectId(v) && /^[a-f0-9]{24}$/i.test(v), 'Invalid id');

const LIMITS = {
  RESUME_TEXT_MAX: 20000,
  RESUME_TEXT_MIN: 200,
  JOB_DESCRIPTION_MAX: 10000,
  ANSWER_MAX: 4000,
  FILE_MAX_BYTES: 5 * 1024 * 1024,
};

const registerSchema = z.object({
  name: trimmed(2, 60, 'Name').regex(/^[\p{L}\p{M} .'-]+$/u, 'Name contains invalid characters'),
  email: z.string().trim().toLowerCase().max(254).email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

const analyzeSchema = z.object({
  resumeText: trimmed(LIMITS.RESUME_TEXT_MIN, LIMITS.RESUME_TEXT_MAX, 'Resume text'),
  fileName: z.string().trim().max(200).optional().default('resume'),
});

const tailorSchema = z.object({
  resumeText: trimmed(LIMITS.RESUME_TEXT_MIN, LIMITS.RESUME_TEXT_MAX, 'Resume text'),
  jobDescription: trimmed(50, LIMITS.JOB_DESCRIPTION_MAX, 'Job description'),
  targetRole: z.string().trim().max(100).optional().default(''),
  company: z.string().trim().max(100).optional().default(''),
  fileName: z.string().trim().max(200).optional().default('resume'),
});

const exportPdfSchema = z.object({
  content: trimmed(20, 30000, 'Resume content'),
  fileName: z
    .string()
    .trim()
    .max(80)
    .regex(/^[\w\- .]*$/, 'Invalid file name')
    .optional()
    .default('tailored-resume'),
});

const INTERVIEW_TYPES = ['hr', 'technical', 'behavioral', 'mixed'];
const EXPERIENCE_LEVELS = ['fresher', 'junior', 'intermediate', 'experienced'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const createInterviewSchema = z.object({
  role: trimmed(2, 100, 'Job role'),
  jobDescription: z.string().trim().max(LIMITS.JOB_DESCRIPTION_MAX).optional().default(''),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  interviewType: z.enum(INTERVIEW_TYPES),
  difficulty: z.enum(DIFFICULTIES),
  questionCount: z.coerce.number().int().min(3).max(10),
});

const answerSchema = z.object({
  questionIndex: z.coerce.number().int().min(0).max(9),
  answer: trimmed(1, LIMITS.ANSWER_MAX, 'Answer').refine(
    (v) => v.split(/\s+/).filter(Boolean).length >= 3,
    'Please write at least a few words so the coach can give useful feedback'
  ),
});

const idParamSchema = z.object({ id: objectId });

module.exports = {
  LIMITS,
  INTERVIEW_TYPES,
  EXPERIENCE_LEVELS,
  DIFFICULTIES,
  registerSchema,
  loginSchema,
  analyzeSchema,
  tailorSchema,
  exportPdfSchema,
  createInterviewSchema,
  answerSchema,
  idParamSchema,
};
