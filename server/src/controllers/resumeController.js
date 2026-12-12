'use strict';
const { extractResumeText } = require('../services/resumeParserService');
const resumeService = require('../services/resumeService');
const { renderResumePdf } = require('../services/pdfExportService');
const { sendSuccess } = require('../utils/responseHelpers');

async function parse(req, res) {
  const parsed = await extractResumeText(req.file);
  sendSuccess(res, parsed);
}

async function analyze(req, res) {
  const record = await resumeService.analyzeResume(req.user.id, req.valid.body);
  sendSuccess(res, record, 201);
}

async function tailor(req, res) {
  const record = await resumeService.tailorResume(req.user.id, req.valid.body);
  sendSuccess(res, record, 201);
}

async function exportPdf(req, res) {
  const { content, fileName } = req.valid.body;
  const pdf = await renderResumePdf(content);
  const safe = (fileName || 'tailored-resume').replace(/[^\w\- ]/g, '').trim().replace(/\s+/g, '-') || 'tailored-resume';
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${safe}.pdf"`,
    'Content-Length': pdf.length,
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
}

async function list(req, res) {
  const kind = typeof req.query.kind === 'string' ? req.query.kind : undefined;
  sendSuccess(res, await resumeService.listAnalyses(req.user.id, { kind }));
}

async function getOne(req, res) {
  sendSuccess(res, await resumeService.getAnalysis(req.user.id, req.valid.params.id));
}

async function remove(req, res) {
  await resumeService.deleteAnalysis(req.user.id, req.valid.params.id);
  sendSuccess(res, { deleted: true });
}

module.exports = { parse, analyze, tailor, exportPdf, list, getOne, remove };
