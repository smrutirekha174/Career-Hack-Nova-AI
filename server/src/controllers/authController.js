'use strict';
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { env } = require('../config/env');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/responseHelpers');
const { COOKIE_NAME } = require('../middleware/authMiddleware');

// A real bcrypt hash used to keep login timing constant when the email does not exist.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-real-password', 10);

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: parseExpiryMs(env.jwtExpiresIn),
  };
}

function parseExpiryMs(value) {
  const m = /^(\d+)([smhd])$/.exec(String(value).trim());
  if (!m) return 24 * 60 * 60 * 1000;
  const mult = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]];
  return Number(m[1]) * mult;
}

function issueSession(res, user) {
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: env.jwtExpiresIn });
  res.cookie(COOKIE_NAME, token, cookieOptions());
  return token;
}

const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, createdAt: u.createdAt });

async function register(req, res) {
  const { name, email, password } = req.valid.body;
  const exists = await User.exists({ email });
  if (exists) throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
  let user;
  try {
    user = await User.create({ name, email, password });
  } catch (err) {
    if (err && err.code === 11000) throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    throw err;
  }
  issueSession(res, user);
  sendSuccess(res, { user: publicUser(user) }, 201);
}

async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+password');
  const ok = user ? await user.comparePassword(password) : await bcrypt.compare(password, DUMMY_HASH).then(() => false);
  if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  issueSession(res, user);
  sendSuccess(res, { user: publicUser(user) });
}

function logout(req, res) {
  const { maxAge, ...opts } = cookieOptions(); // eslint-disable-line no-unused-vars
  res.clearCookie(COOKIE_NAME, opts);
  sendSuccess(res, { loggedOut: true });
}

async function me(req, res) {
  const user = await User.findById(req.user.id).lean();
  if (!user) throw new AppError(401, 'INVALID_TOKEN', 'Please log in again');
  sendSuccess(res, { user: publicUser(user) });
}

module.exports = { register, login, logout, me, parseExpiryMs };
