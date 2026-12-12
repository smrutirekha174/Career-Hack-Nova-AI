'use strict';
const path = require('path');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');
const AppError = require('../utils/AppError');
const { LIMITS } = require('../utils/validators');

const PARSE_TIMEOUT_MS = 15000;

/** Detects the real file type from magic bytes (never trust extension/MIME alone). */
function sniffType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;
  if (buffer.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) return 'docx';
  return null;
}

function normaliseText(raw) {
  return String(raw || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // control chars
    .replace(/[ \t ]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^-- \d+ of \d+ --$/gm, '') // pdf-parse page markers
    .trim();
}

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new AppError(422, 'RESUME_UNREADABLE', 'The file took too long to read. Try a simpler PDF or DOCX')), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function parsePdf(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy().catch(() => {});
  }
}

async function parseDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Extracts plain text from an uploaded resume (multer memory file).
 * @returns {Promise<{ text: string, fileName: string, fileType: 'pdf'|'docx', truncated: boolean, characters: number }>}
 */
async function extractResumeText(file) {
  if (!file || !file.buffer || !file.buffer.length) {
    throw new AppError(400, 'NO_FILE', 'Please choose a PDF or DOCX resume to upload');
  }
  const ext = path.extname(file.originalname || '').toLowerCase().replace('.', '');
  const realType = sniffType(file.buffer);
  if (!realType || realType !== ext) {
    throw new AppError(415, 'UNSUPPORTED_FILE', 'The file content does not match a valid PDF or DOCX document');
  }

  let raw;
  try {
    raw = await withTimeout(realType === 'pdf' ? parsePdf(file.buffer) : parseDocx(file.buffer), PARSE_TIMEOUT_MS);
  } catch (err) {
    if (err instanceof AppError) throw err;
    const msg = String(err?.message || '');
    if (/password|encrypt/i.test(msg)) {
      throw new AppError(422, 'RESUME_UNREADABLE', 'This PDF is password-protected. Please upload an unlocked copy');
    }
    throw new AppError(422, 'RESUME_UNREADABLE', 'We could not read this file. It may be corrupted. Try re-exporting it as PDF or DOCX');
  }

  const text = normaliseText(raw);
  if (text.length < LIMITS.RESUME_TEXT_MIN) {
    throw new AppError(
      422,
      'RESUME_UNREADABLE',
      'We could not find enough text in this file. If it is a scanned image, export a text-based PDF or DOCX instead'
    );
  }

  const truncated = text.length > LIMITS.RESUME_TEXT_MAX;
  const safeName = path.basename(file.originalname).replace(/[^\w\- .()]/g, '_').slice(0, 200);
  return {
    text: truncated ? text.slice(0, LIMITS.RESUME_TEXT_MAX) : text,
    fileName: safeName,
    fileType: realType,
    truncated,
    characters: Math.min(text.length, LIMITS.RESUME_TEXT_MAX),
  };
}

module.exports = { extractResumeText, sniffType, normaliseText };
