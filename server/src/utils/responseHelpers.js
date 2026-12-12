'use strict';

const sendSuccess = (res, data, status = 200) => res.status(status).json({ success: true, data });

const sendError = (res, status, code, message, details) =>
  res.status(status).json({ success: false, error: { code, message, ...(details ? { details } : {}) } });

module.exports = { sendSuccess, sendError };
