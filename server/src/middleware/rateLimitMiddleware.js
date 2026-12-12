'use strict';
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { env } = require('../config/env');

const handler = (req, res) =>
  res.status(429).json({
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a few minutes and try again' },
  });

const common = { standardHeaders: 'draft-8', legacyHeaders: false, handler, skip: () => env.isTest };

const globalLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 300 });

const authLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 20 });

/** Per-user limit for expensive AI endpoints (falls back to IP). */
const aiLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: env.aiRateLimitMax,
  keyGenerator: (req) => (req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
});

module.exports = { globalLimiter, authLimiter, aiLimiter };
