'use strict';
/**
 * Failover from Gemini to the backup (OpenAI-compatible) LLM.
 * Both providers are mocked: no network, no real keys.
 */
const mocks = require('./helpers/aiMocks');

const FB = { apiKey: 'fb-test-key', baseUrl: 'https://llm.example.test/v1', host: 'llm.example.test', models: ['backup-model', 'second-model'], maxTokens: 4096 };

function load({ gemini = true, fallback = true } = {}) {
  jest.resetModules();
  const generateContent = jest.fn();
  jest.doMock('../src/config/ai', () => ({
    getAiClient: () => (gemini ? { models: { generateContent } } : null),
    getFallbackConfig: () => (fallback ? FB : null),
    AI_MODEL: 'gemini-test',
  }));
  const svc = require('../src/services/aiService');
  const { json, zod } = require('../src/schemas/aiSchemas');
  const call = (name = 'interviewSummary') =>
    svc.generateJson({ task: 't', systemInstruction: 's', prompt: 'p', jsonSchema: json[name], zodSchema: zod[name] });
  return { svc, call, generateContent, json };
}

const okChat = (obj) => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(obj) }, finish_reason: 'stop' }] }) });
const httpErr = (status, text) => ({ ok: false, status, text: async () => text });

afterEach(() => {
  delete global.fetch;
});

describe('AI failover', () => {
  test('Gemini quota error → same request answered by the backup, then Gemini is skipped while cooling down', async () => {
    const { call, generateContent } = load();
    generateContent.mockRejectedValue(Object.assign(new Error('RESOURCE_EXHAUSTED: quota'), { status: 429 }));
    global.fetch = jest.fn().mockResolvedValue(okChat(mocks.summary));

    const out = await call();
    expect(out.readinessLevel).toBe('almost_ready');
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await call(); // within cooldown: Gemini not called again
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('backup request uses JSON mode, bearer auth and includes the schema', async () => {
    const { call, generateContent, json } = load();
    generateContent.mockRejectedValue(Object.assign(new Error('unavailable'), { status: 503 }));
    global.fetch = jest.fn().mockResolvedValue(okChat(mocks.summary));
    await call();
    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toBe('https://llm.example.test/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer fb-test-key');
    const body = JSON.parse(init.body);
    expect(body.model).toBe('backup-model');
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.messages[0].content).toContain(JSON.stringify(json.interviewSummary));
    expect(body.messages[0].content).toMatch(/untrusted user DATA/);
  });

  test('works with only the backup configured (no Gemini key)', async () => {
    const { call, generateContent } = load({ gemini: false });
    global.fetch = jest.fn().mockResolvedValue(okChat(mocks.summary));
    expect((await call()).readinessLevel).toBe('almost_ready');
    expect(generateContent).not.toHaveBeenCalled();
  });

  test('backup output is still schema-validated, with one corrective retry', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest.fn().mockResolvedValueOnce(okChat({ oops: true })).mockResolvedValueOnce(okChat(mocks.summary));
    expect((await call()).readinessLevel).toBe('almost_ready');
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('retries without JSON mode when a model does not support it', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(httpErr(400, '{"error":{"message":"response_format json_object is not supported by this model"}}'))
      .mockResolvedValueOnce(okChat(mocks.summary));
    await call();
    expect(JSON.parse(global.fetch.mock.calls[1][1].body).response_format).toBeUndefined();
  });

  test('when both providers fail, the last error is returned (never a fake answer)', async () => {
    const { call, generateContent } = load();
    generateContent.mockRejectedValue(Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }));
    global.fetch = jest.fn().mockResolvedValue(httpErr(429, 'rate limit reached'));
    await expect(call()).rejects.toMatchObject({ status: 429, code: 'AI_RATE_LIMITED' });
  });

  test('no keys at all → clear configuration error', async () => {
    const { call } = load({ gemini: false, fallback: false });
    await expect(call()).rejects.toMatchObject({ status: 503, code: 'AI_UNAVAILABLE' });
  });

  test('backup auth error maps to a safe message without leaking the provider response', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest.fn().mockResolvedValue(httpErr(401, 'Invalid API Key sk-secret-detail'));
    const err = await call().catch((e) => e);
    expect(err.code).toBe('AI_UNAVAILABLE');
    expect(err.message).not.toMatch(/sk-secret/);
  });
});

describe('AI failover limits', () => {
  test('backup "request too large" (413) gets a clear, actionable message', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest.fn().mockResolvedValue(httpErr(413, 'Request too large for model: tokens per minute limit'));
    const err = await call().catch((e) => e);
    expect(err.code).toBe('AI_RATE_LIMITED');
    expect(err.message).toMatch(/shorter resume/);
  });
});

describe('backup model list', () => {
  test('moves to the next model when one is not available for the key, and remembers it', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(httpErr(404, '{"error":{"message":"The model `backup-model` does not exist or you do not have access to it.","code":"model_not_found"}}'))
      .mockResolvedValue(okChat(mocks.summary));
    expect((await call()).readinessLevel).toBe('almost_ready');
    expect(JSON.parse(global.fetch.mock.calls[1][1].body).model).toBe('second-model');
    await call(); // next request goes straight to the working model
    expect(JSON.parse(global.fetch.mock.calls[2][1].body).model).toBe('second-model');
  });

  test('when every model is unavailable, a clear configuration error is returned', async () => {
    const { call } = load({ gemini: false });
    global.fetch = jest.fn().mockResolvedValue(httpErr(404, 'model_not_found'));
    await expect(call()).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
