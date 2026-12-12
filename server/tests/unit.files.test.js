'use strict';
const { extractResumeText, sniffType } = require('../src/services/resumeParserService');
const { renderResumePdf, isHeading } = require('../src/services/pdfExportService');
const { SAMPLE_RESUME, makePdf, makeDocx } = require('./helpers/fixtures');

const file = (buffer, originalname) => ({ buffer, originalname, mimetype: 'application/octet-stream' });

describe('resume parsing', () => {
  test('extracts text from a real PDF', async () => {
    const pdf = await makePdf(SAMPLE_RESUME);
    const out = await extractResumeText(file(pdf, 'cv.pdf'));
    expect(out.fileType).toBe('pdf');
    expect(out.text).toMatch(/Software Engineering Intern/);
    expect(out.truncated).toBe(false);
  });

  test('extracts text from a real DOCX', async () => {
    const docx = await makeDocx(SAMPLE_RESUME);
    const out = await extractResumeText(file(docx, 'cv.docx'));
    expect(out.fileType).toBe('docx');
    expect(out.text).toMatch(/B\.Tech Computer Science/);
  });

  test('rejects a file whose content does not match its extension', async () => {
    await expect(extractResumeText(file(Buffer.from('MZ fake exe content here'), 'cv.pdf'))).rejects.toMatchObject({ status: 415 });
    const docx = await makeDocx(SAMPLE_RESUME);
    await expect(extractResumeText(file(docx, 'cv.pdf'))).rejects.toMatchObject({ status: 415 });
  });

  test('rejects an empty upload', async () => {
    await expect(extractResumeText(file(Buffer.alloc(0), 'cv.pdf'))).rejects.toMatchObject({ status: 400 });
  });

  test('rejects a PDF without enough text (never analyses unreadable files)', async () => {
    const pdf = await makePdf('Hi');
    await expect(extractResumeText(file(pdf, 'cv.pdf'))).rejects.toMatchObject({ status: 422, code: 'RESUME_UNREADABLE' });
  });

  test('rejects a corrupted PDF gracefully', async () => {
    const broken = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.from('garbage'.repeat(50))]);
    await expect(extractResumeText(file(broken, 'cv.pdf'))).rejects.toMatchObject({ status: 422 });
  });

  test('magic byte sniffing', () => {
    expect(sniffType(Buffer.from('%PDF-1.4'))).toBe('pdf');
    expect(sniffType(Buffer.from([0x50, 0x4b, 0x03, 0x04, 0]))).toBe('docx');
    expect(sniffType(Buffer.from('hello'))).toBeNull();
  });
});

describe('PDF export', () => {
  test('renders a valid, text-based PDF that round-trips through the parser', async () => {
    const pdf = await renderResumePdf(`${SAMPLE_RESUME}\n- Bullet with “smart quotes” – and dash`);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    const out = await extractResumeText(file(pdf, 'export.pdf'));
    expect(out.text).toMatch(/Acme Tech/);
    expect(out.text).toMatch(/smart quotes/);
  });

  test('heading detection', () => {
    expect(isHeading('EXPERIENCE')).toBe(true);
    expect(isHeading('Software Engineer')).toBe(false);
    expect(isHeading('- BULLET')).toBe(false);
  });
});
