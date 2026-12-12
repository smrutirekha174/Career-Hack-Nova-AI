'use strict';
const { registerSchema, answerSchema, createInterviewSchema, idParamSchema, tailorSchema } = require('../src/utils/validators');
const { clean } = require('../src/middleware/sanitizeMiddleware');

describe('request validators', () => {
  test('register accepts a valid payload and normalises email', () => {
    const r = registerSchema.parse({ name: 'Alice Doe', email: '  ALICE@Example.com ', password: 'secret123' });
    expect(r.email).toBe('alice@example.com');
  });

  test.each([
    [{ name: 'A', email: 'a@b.co', password: 'secret123' }, 'Name'],
    [{ name: 'Alice', email: 'not-an-email', password: 'secret123' }, 'email'],
    [{ name: 'Alice', email: 'a@b.co', password: 'short1' }, '8 characters'],
    [{ name: 'Alice', email: 'a@b.co', password: 'nodigitshere' }, 'number'],
    [{ name: '<script>', email: 'a@b.co', password: 'secret123' }, 'invalid characters'],
  ])('register rejects %j', (payload, fragment) => {
    const r = registerSchema.safeParse(payload);
    expect(r.success).toBe(false);
    expect(r.error.issues.map((i) => i.message).join(' ')).toMatch(new RegExp(fragment, 'i'));
  });

  test('register rejects operator objects (NoSQL injection)', () => {
    expect(registerSchema.safeParse({ name: 'Alice', email: { $gt: '' }, password: 'secret123' }).success).toBe(false);
  });

  test('answer requires at least 3 words', () => {
    expect(answerSchema.safeParse({ questionIndex: 0, answer: 'yes' }).success).toBe(false);
    expect(answerSchema.safeParse({ questionIndex: 0, answer: 'I would use caching here' }).success).toBe(true);
  });

  test('interview config enforces enums and question bounds', () => {
    const base = { role: 'Backend Developer', experienceLevel: 'junior', interviewType: 'technical', difficulty: 'medium', questionCount: 5 };
    expect(createInterviewSchema.safeParse(base).success).toBe(true);
    expect(createInterviewSchema.safeParse({ ...base, questionCount: 50 }).success).toBe(false);
    expect(createInterviewSchema.safeParse({ ...base, interviewType: 'other' }).success).toBe(false);
  });

  test('object id param validation', () => {
    expect(idParamSchema.safeParse({ id: '507f1f77bcf86cd799439011' }).success).toBe(true);
    expect(idParamSchema.safeParse({ id: '../../etc' }).success).toBe(false);
  });

  test('tailor enforces job description minimum length', () => {
    expect(tailorSchema.safeParse({ resumeText: 'x'.repeat(300), jobDescription: 'too short' }).success).toBe(false);
  });
});

describe('sanitize middleware', () => {
  test('removes $ and dotted keys recursively and prototype keys', () => {
    const body = JSON.parse('{"email":{"$ne":null},"a.b":1,"nested":{"$where":"x","ok":2},"__proto__":{"admin":true},"list":[{"$gt":1}]}');
    clean(body);
    expect(body).toEqual({ email: {}, nested: { ok: 2 }, list: [{}] });
    expect({}.admin).toBeUndefined();
  });
});
