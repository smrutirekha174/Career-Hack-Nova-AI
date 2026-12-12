'use strict';

/**
 * Removes keys that start with "$" or contain "." (MongoDB operator injection),
 * plus prototype-pollution keys. Express 5 compatible (mutates in place).
 */
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

function clean(value, depth = 0) {
  if (depth > 20 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      value[i] = clean(v, depth + 1);
    });
    return value;
  }
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.') || FORBIDDEN.has(key)) {
      delete value[key];
    } else {
      value[key] = clean(value[key], depth + 1);
    }
  }
  return value;
}

function sanitize(req, res, next) {
  if (req.body) clean(req.body);
  if (req.params) clean(req.params);
  // req.query is a getter in Express 5; clean the parsed object in place.
  if (req.query && typeof req.query === 'object') clean(req.query);
  next();
}

module.exports = { sanitize, clean };
