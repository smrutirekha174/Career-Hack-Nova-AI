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

module.exports = { getAiClient, AI_MODEL: env.geminiModel };
