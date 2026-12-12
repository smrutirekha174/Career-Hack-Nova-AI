'use strict';
const PDFDocument = require('pdfkit');

// Characters outside WinAnsi (used by the built-in PDF fonts) are mapped or dropped.
const REPLACEMENTS = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '•': '-', '…': '...', ' ': ' ' };
function toWinAnsi(s) {
  return String(s)
    .replace(/[‘’“”–—•… ]/g, (c) => REPLACEMENTS[c])
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA1-\xFF]/g, '');
}

const isHeading = (line) => line.length <= 40 && /[A-Z]/.test(line) && line === line.toUpperCase() && !/^[-*•]/.test(line) && !/@|\d{3}/.test(line);
const isBullet = (line) => /^[-*•]\s+/.test(line);

/**
 * Renders plain-text resume content into a clean, single-column, text-based (ATS-friendly) PDF.
 * @param {string} content
 * @returns {Promise<Buffer>}
 */
function renderResumePdf(content) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 50, left: 56, right: 56 }, info: { Title: 'Resume', Producer: 'AI Resume Tailor' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const lines = toWinAnsi(content).replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim());
    let first = true;

    for (const line of lines) {
      if (!line) {
        doc.moveDown(0.35);
        continue;
      }
      if (first) {
        doc.font('Helvetica-Bold').fontSize(18).fillColor('#111111').text(line, { width, align: 'left' });
        doc.moveDown(0.2);
        first = false;
        continue;
      }
      if (isHeading(line)) {
        doc.moveDown(0.5);
        doc.font('Helvetica-Bold').fontSize(11.5).fillColor('#1f2a6b').text(line, { width, characterSpacing: 0.5 });
        const y = doc.y + 1;
        doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.margins.left + width, y).lineWidth(0.6).strokeColor('#9aa3c7').stroke();
        doc.moveDown(0.35);
      } else if (isBullet(line)) {
        doc.font('Helvetica').fontSize(10.5).fillColor('#222222').text(`-  ${line.replace(/^[-*•]\s+/, '')}`, { width, indent: 0, paragraphGap: 1.5 });
      } else {
        doc.font('Helvetica').fontSize(10.5).fillColor('#222222').text(line, { width, paragraphGap: 1.5 });
      }
    }
    doc.end();
  });
}

module.exports = { renderResumePdf, toWinAnsi, isHeading };
