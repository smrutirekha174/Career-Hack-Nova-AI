'use strict';
/**
 * Full HTTP + database integration tests.
 * Uses mongodb-memory-server (downloads a MongoDB binary on first run) and mocks ONLY the AI service.
 * Set SKIP_DB_TESTS=1 to skip in environments that cannot download MongoDB.
 */
jest.mock('../src/services/aiService', () => ({ generateJson: jest.fn() }));

const request = require('supertest');
const mongoose = require('mongoose');
const { generateJson } = require('../src/services/aiService');
const AppError = require('../src/utils/AppError');
const { createApp } = require('../src/app');
const User = require('../src/models/User');
const mocks = require('./helpers/aiMocks');
const { SAMPLE_RESUME, makePdf } = require('./helpers/fixtures');

const d = process.env.SKIP_DB_TESTS === '1' ? describe.skip : describe;

d('API integration (MongoDB)', () => {
  let mongod;
  let app;

  beforeAll(async () => {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await User.init(); // build unique index
    app = createApp();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  beforeEach(() => generateJson.mockReset());

  const register = (agent, name, email) => agent.post('/api/auth/register').send({ name, email, password: 'Password123' });

  async function loggedIn(name, email) {
    const agent = request.agent(app);
    const res = await register(agent, name, email);
    expect(res.status).toBe(201);
    return agent;
  }

  describe('authentication', () => {
    test('register sets httpOnly cookie, never returns password', async () => {
      const res = await request(app).post('/api/auth/register').send({ name: 'Reg User', email: 'reg@test.com', password: 'Password123' });
      expect(res.status).toBe(201);
      expect(res.body.data.user.email).toBe('reg@test.com');
      expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);
      expect(res.headers['set-cookie'][0]).toMatch(/rc_token=.+HttpOnly/i);
    });

    test('password is stored as a bcrypt hash with cost 10', async () => {
      const user = await User.findOne({ email: 'reg@test.com' }).select('+password').lean();
      expect(user.password).toMatch(/^\$2[ab]\$10\$/);
      expect(user.password).not.toBe('Password123');
    });

    test('duplicate email -> 409', async () => {
      const res = await request(app).post('/api/auth/register').send({ name: 'Dup', email: 'REG@test.com', password: 'Password123' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_TAKEN');
    });

    test('login success + /me', async () => {
      const agent = request.agent(app);
      const res = await agent.post('/api/auth/login').send({ email: 'reg@test.com', password: 'Password123' });
      expect(res.status).toBe(200);
      const me = await agent.get('/api/auth/me');
      expect(me.status).toBe(200);
      expect(me.body.data.user.name).toBe('Reg User');
    });

    test('invalid credentials -> 401 with identical message for unknown email', async () => {
      const wrongPw = await request(app).post('/api/auth/login').send({ email: 'reg@test.com', password: 'WrongPass1' });
      const noUser = await request(app).post('/api/auth/login').send({ email: 'ghost@test.com', password: 'WrongPass1' });
      expect(wrongPw.status).toBe(401);
      expect(noUser.status).toBe(401);
      expect(wrongPw.body.error.message).toBe(noUser.body.error.message);
    });

    test('logout invalidates the browser session', async () => {
      const agent = request.agent(app);
      await agent.post('/api/auth/login').send({ email: 'reg@test.com', password: 'Password123' });
      await agent.post('/api/auth/logout');
      expect((await agent.get('/api/auth/me')).status).toBe(401);
    });
  });

  describe('resume features', () => {
    let alice;
    let bob;
    let aliceAnalysisId;

    beforeAll(async () => {
      alice = await loggedIn('Alice', 'alice@test.com');
      bob = await loggedIn('Bob', 'bob@test.com');
    });

    test('upload + parse a PDF resume', async () => {
      const pdf = await makePdf(SAMPLE_RESUME);
      const res = await alice.post('/api/resume/parse').attach('resume', pdf, { filename: 'cv.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(200);
      expect(res.body.data.text).toMatch(/Acme Tech/);
    });

    test('invalid upload type -> 415', async () => {
      const res = await alice.post('/api/resume/parse').attach('resume', Buffer.from('hello world'), { filename: 'cv.txt', contentType: 'text/plain' });
      expect(res.status).toBe(415);
    });

    test('oversized upload -> 413', async () => {
      const big = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(5 * 1024 * 1024 + 10, 0x20)]);
      const res = await alice.post('/api/resume/parse').attach('resume', big, { filename: 'big.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(413);
    });

    test('analyze stores a record with the AI score', async () => {
      generateJson.mockResolvedValueOnce(mocks.analysis);
      const res = await alice.post('/api/resume/analyze').send({ resumeText: SAMPLE_RESUME, fileName: 'cv.pdf' });
      expect(res.status).toBe(201);
      expect(res.body.data.score).toBe(72);
      expect(generateJson).toHaveBeenCalledTimes(1);
      expect(generateJson.mock.calls[0][0].prompt).toContain('Acme Tech');
      aliceAnalysisId = res.body.data.id;
    });

    test('too-short resume text is rejected before any AI call', async () => {
      const res = await alice.post('/api/resume/analyze').send({ resumeText: 'short' });
      expect(res.status).toBe(400);
      expect(generateJson).not.toHaveBeenCalled();
    });

    test('AI failure is surfaced as a typed error, nothing stored', async () => {
      generateJson.mockRejectedValueOnce(new AppError(503, 'AI_UNAVAILABLE', 'The AI service is temporarily unavailable. Please try again'));
      const before = (await alice.get('/api/resume/analyses')).body.data.length;
      const res = await alice.post('/api/resume/analyze').send({ resumeText: SAMPLE_RESUME });
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('AI_UNAVAILABLE');
      expect((await alice.get('/api/resume/analyses')).body.data.length).toBe(before);
    });

    test('tailor returns tailored content + verification suggestions', async () => {
      generateJson.mockResolvedValueOnce(mocks.tailor);
      const res = await alice
        .post('/api/resume/tailor')
        .send({ resumeText: SAMPLE_RESUME, jobDescription: 'We need a Node.js backend developer with AWS experience and REST API design skills.', targetRole: 'Backend Dev' });
      expect(res.status).toBe(201);
      expect(res.body.data.result.missingKeywords).toContain('AWS');
      expect(res.body.data.result.suggestionsRequiringVerification.length).toBeGreaterThan(0);
    });

    test('export PDF returns a PDF file', async () => {
      const res = await alice.post('/api/resume/export-pdf').send({ content: mocks.tailor.tailoredResume, fileName: 'my resume' }).buffer(true);
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe('application/pdf');
      expect(res.headers['content-disposition']).toMatch(/my-resume\.pdf/);
    });

    test('ownership: Bob cannot read or delete Alice\'s analysis', async () => {
      expect((await bob.get(`/api/resume/analyses/${aliceAnalysisId}`)).status).toBe(404);
      expect((await bob.delete(`/api/resume/analyses/${aliceAnalysisId}`)).status).toBe(404);
      expect((await bob.get('/api/resume/analyses')).body.data).toHaveLength(0);
      expect((await alice.get(`/api/resume/analyses/${aliceAnalysisId}`)).status).toBe(200);
    });

    test('owner can delete', async () => {
      expect((await alice.delete(`/api/resume/analyses/${aliceAnalysisId}`)).status).toBe(200);
      expect((await alice.get(`/api/resume/analyses/${aliceAnalysisId}`)).status).toBe(404);
    });
  });

  describe('mock interview flow + history', () => {
    let carol;
    let dave;
    let interviewId;

    beforeAll(async () => {
      carol = await loggedIn('Carol', 'carol@test.com');
      dave = await loggedIn('Dave', 'dave@test.com');
    });

    test('create interview generates questions', async () => {
      generateJson.mockResolvedValueOnce(mocks.questions(3));
      const res = await carol.post('/api/interviews').send({ role: 'Backend Developer', experienceLevel: 'junior', interviewType: 'technical', difficulty: 'medium', questionCount: 3 });
      expect(res.status).toBe(201);
      expect(res.body.data.questions).toHaveLength(3);
      expect(res.body.data.status).toBe('in_progress');
      interviewId = res.body.data.id;
    });

    test('answer evaluation is stored per question', async () => {
      generateJson.mockResolvedValueOnce({ ...mocks.evaluation, technicalCorrectness: 70 });
      const res = await carol.post(`/api/interviews/${interviewId}/answers`).send({ questionIndex: 0, answer: 'The event loop processes callbacks from the queue' });
      expect(res.status).toBe(200);
      expect(res.body.data.feedback.score).toBe(70);
      expect(generateJson.mock.calls[0][0].prompt).toContain('The event loop processes callbacks');
    });

    test('AI failure during answer keeps question unanswered (user can retry)', async () => {
      generateJson.mockRejectedValueOnce(new AppError(429, 'AI_RATE_LIMITED', 'busy'));
      const res = await carol.post(`/api/interviews/${interviewId}/answers`).send({ questionIndex: 1, answer: 'Some answer about streams here' });
      expect(res.status).toBe(429);
      const s = await carol.get(`/api/interviews/${interviewId}`);
      expect(s.body.data.questions[1].answer).toBe('');
    });

    test('another user cannot answer, read, complete or delete it', async () => {
      expect((await dave.get(`/api/interviews/${interviewId}`)).status).toBe(404);
      expect((await dave.post(`/api/interviews/${interviewId}/answers`).send({ questionIndex: 1, answer: 'hijack this answer now' })).status).toBe(404);
      expect((await dave.post(`/api/interviews/${interviewId}/complete`)).status).toBe(404);
      expect((await dave.delete(`/api/interviews/${interviewId}`)).status).toBe(404);
      expect(generateJson).not.toHaveBeenCalled();
    });

    test('complete computes the real average (unanswered = 0) and stores the report', async () => {
      generateJson.mockResolvedValueOnce(mocks.summary);
      const res = await carol.post(`/api/interviews/${interviewId}/complete`);
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('completed');
      expect(res.body.data.finalScore).toBe(Math.round(70 / 3));
      expect(res.body.data.summary.breakdown.answered).toBe(1);
      expect(res.body.data.summary.readinessLevel).toBe('almost_ready');
    });

    test('completed interview rejects new answers', async () => {
      const res = await carol.post(`/api/interviews/${interviewId}/answers`).send({ questionIndex: 1, answer: 'late answer for this question' });
      expect(res.status).toBe(409);
    });

    test('history lists only own interviews; dashboard uses real data', async () => {
      const list = await carol.get('/api/interviews');
      expect(list.body.data).toHaveLength(1);
      expect(list.body.data[0].finalScore).toBe(23);
      expect((await dave.get('/api/interviews')).body.data).toHaveLength(0);

      const dash = await carol.get('/api/dashboard');
      expect(dash.status).toBe(200);
      expect(dash.body.data.stats.interviewsCompleted).toBe(1);
      expect(dash.body.data.stats.averageInterviewScore).toBe(23);
      const empty = await dave.get('/api/dashboard');
      expect(empty.body.data.stats.interviewsCompleted).toBe(0);
      expect(empty.body.data.activity).toHaveLength(0);
    });

    test('owner can delete history', async () => {
      expect((await carol.delete(`/api/interviews/${interviewId}`)).status).toBe(200);
      expect((await carol.get('/api/interviews')).body.data).toHaveLength(0);
    });
  });
});
