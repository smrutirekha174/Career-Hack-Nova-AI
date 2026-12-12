'use strict';
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const COOKIE_NAME = 'rc_token';

/** Reads the JWT from the httpOnly cookie (preferred) or an `Authorization: Bearer <token>` header. */
function extractToken(req) {
  if (req.cookies && typeof req.cookies[COOKIE_NAME] === 'string') return req.cookies[COOKIE_NAME];
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Please log in to continue');

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'Your session has expired. Please log in again');
    }

    const user = await User.findById(String(payload.sub)).lean();
    if (!user) throw new AppError(401, 'INVALID_TOKEN', 'Your session has expired. Please log in again');

    req.user = { id: String(user._id), name: user.name, email: user.email };
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { protect, extractToken, COOKIE_NAME };
