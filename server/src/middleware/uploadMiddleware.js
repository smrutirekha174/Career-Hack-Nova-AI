'use strict';
const multer = require('multer');
const path = require('path');
const AppError = require('../utils/AppError');
const { LIMITS } = require('../utils/validators');

const ALLOWED = {
  '.pdf': ['application/pdf'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/octet-stream', 'application/zip'],
};

const upload = multer({
  storage: multer.memoryStorage(), // never written to disk
  limits: { fileSize: LIMITS.FILE_MAX_BYTES, files: 1, fields: 5 },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED[ext] || !ALLOWED[ext].includes(file.mimetype)) {
      return cb(new AppError(415, 'UNSUPPORTED_FILE', 'Only PDF and DOCX files are supported'));
    }
    cb(null, true);
  },
});

/** Single-file upload under the "resume" field. */
const uploadResume = upload.single('resume');

module.exports = { uploadResume };
