'use strict';
require('dotenv').config({ quiet: true });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  // Backup LLM: any OpenAI-compatible chat-completions API (Groq, OpenRouter, OpenAI, Mistral, ...).
  fallbackApiKey: process.env.FALLBACK_AI_API_KEY || '',
  fallbackBaseUrl: (process.env.FALLBACK_AI_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
  // One model or a comma-separated list, tried in order if a model is unavailable for the key.
  fallbackModels: (process.env.FALLBACK_AI_MODEL || 'llama-3.3-70b-versatile,openai/gpt-oss-120b,llama-3.1-8b-instant')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean),
  fallbackMaxTokens: Number(process.env.FALLBACK_AI_MAX_TOKENS) || 4096,
  // After Gemini reports quota exhaustion, skip it for this long and go straight to the backup.
  primaryCooldownMs: Number(process.env.AI_PRIMARY_COOLDOWN_MS) || 10 * 60 * 1000,
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
  aiRateLimitMax: Number(process.env.AI_RATE_LIMIT_MAX) || 20,
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 60000,
};

/** Fail fast on missing / weak configuration (never logs the values themselves). */
function assertEnv() {
  const problems = [];
  if (!env.mongoUri) problems.push('MONGO_URI is not set');
  if (!env.jwtSecret || env.jwtSecret.length < 32) problems.push('JWT_SECRET must be at least 32 characters');
  if (!env.geminiApiKey && !env.fallbackApiKey) {
    problems.push('AI_KEYS: neither GEMINI_API_KEY nor FALLBACK_AI_API_KEY is set (AI features will be unavailable)');
  } else if (!env.geminiApiKey) {
    console.warn('[config] GEMINI_API_KEY is not set; using only the backup LLM (FALLBACK_AI_API_KEY)');
  }
  if (isProd && env.clientOrigins.some((o) => o === '*')) problems.push('CLIENT_ORIGIN must not be "*" in production');

  const fatal = problems.filter((p) => !p.startsWith('AI_KEYS') || isProd);
  problems.forEach((p) => console.warn(`[config] ${p}`));
  if (fatal.length) {
    throw new Error(`Invalid configuration: ${fatal.join('; ')}`);
  }
}

module.exports = { env, assertEnv };
