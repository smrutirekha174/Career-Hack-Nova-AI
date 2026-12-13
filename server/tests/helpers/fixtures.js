'use strict';
const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph } = require('docx');

const SAMPLE_RESUME = `Smruti Rekha Nayak
smruti.nayak@example.com | +91 90000 00000 | Bengaluru
SUMMARY
Final-year Computer Science student with internship experience building REST APIs in Node.js and React dashboards.
SKILLS
JavaScript, Node.js, Express, React, MongoDB, Git, REST APIs, SQL
EXPERIENCE
Software Engineering Intern, Acme Tech (Jan 2026 - Jun 2026)
- Built 6 REST endpoints in Express for an inventory service used by 3 internal teams
- Wrote Jest tests that raised coverage from 40% to 72%
PROJECTS
Campus Events App - React + Firebase app used by 500+ students
EDUCATION
B.Tech Computer Science, XYZ Institute of Technology, 2022 - 2026, CGPA 8.4`;

function makePdf(text) {
  return new Promise((resolve) => {
    const doc = new PDFDocument();
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.text(text);
    doc.end();
  });
}

async function makeDocx(text) {
  const doc = new Document({ sections: [{ children: text.split('\n').map((l) => new Paragraph(l)) }] });
  return Packer.toBuffer(doc);
}

module.exports = { SAMPLE_RESUME, makePdf, makeDocx };
