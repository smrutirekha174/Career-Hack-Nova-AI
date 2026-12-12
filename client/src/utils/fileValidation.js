const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = {
  '.pdf': ['application/pdf'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};

/** Client-side validation mirrors the server rules (server still re-validates by magic bytes). */
export function validateResumeFile(file) {
  if (!file) return 'Please choose a file';
  const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
  if (!ACCEPT[ext]) return 'Only PDF and DOCX files are supported';
  if (file.size === 0) return 'This file is empty';
  if (file.size > MAX_BYTES) return 'File is too large. Maximum size is 5 MB';
  return null;
}
