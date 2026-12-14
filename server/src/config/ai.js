'use strict';
const { GoogleGenAI } = require('@google/genai');
const { env } = require('./env');

let client = null;

/** Lazily create the Gemini client so the server can boot (and tests run) without a key. */
function getAiClient() {
  if (!env.geminiApiKey) return null;
  if (!client) client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  return client;
}

/** Backup provider settings (OpenAI-compatible chat completions), or null when not configured. */
function getFallbackConfig() {
  if (!env.fallbackApiKey) return null;
  return {
    apiKey: env.fallbackApiKey,
    baseUrl: env.fallbackBaseUrl,
    models: env.fallbackModels,
    host: (() => {
      try {
        return new URL(env.fallbackBaseUrl).host;
      } catch {
        return 'invalid FALLBACK_AI_BASE_URL';
      }
    })(),
    maxTokens: env.fallbackMaxTokens,
  };
}

module.exports = { getAiClient, getFallbackConfig, AI_MODEL: env.geminiModel };
