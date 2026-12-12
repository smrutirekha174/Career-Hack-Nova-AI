'use strict';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_that_is_definitely_longer_than_32_chars';
process.env.GEMINI_API_KEY = 'test-key-not-real';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
