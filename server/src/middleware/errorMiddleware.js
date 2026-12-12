'use strict';
const multer = require('multer');
const AppError = require('../utils/AppError');
const { sendError } = require('../utils/responseHelpers');

function notFound(req, res) {
  sendError(res, 404, 'NOT_FOUND', 'Route not found');
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    if (err.status >= 500) console.error(`[error] ${err.code}: ${err.message}`, err.cause || '');
    return sendError(res, err.status, err.code, err.message, err.details);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return sendError(res, 413, 'FILE_TOO_LARGE', 'File is too large. Maximum size is 5 MB');
    return sendError(res, 400, 'UPLOAD_ERROR', 'Upload a single PDF or DOCX file in the "resume" field');
  }

  if (err && err.type === 'entity.too.large') return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  if (err && err.type === 'entity.parse.failed') return sendError(res, 400, 'INVALID_JSON', 'Malformed JSON body');
  if (err && err.name === 'CastError') return sendError(res, 400, 'INVALID_ID', 'Invalid id');
  if (err && err.code === 11000) return sendError(res, 409, 'DUPLICATE', 'A record with these details already exists');
  if (err && err.message === 'Not allowed by CORS') return sendError(res, 403, 'CORS_BLOCKED', 'Origin not allowed');

  // Unknown error: log full details server-side, never leak them to the client.
  console.error('[error] Unhandled:', err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Something went wrong. Please try again');
}

module.exports = { notFound, errorHandler };
