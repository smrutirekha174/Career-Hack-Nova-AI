'use strict';
/** Neutralise tag-breaking sequences so user data cannot close our delimiters. */
const fence = (tag, value) => `<${tag}>\n${String(value || '').replace(/<\/?(resume|job_description|question|answer|context|transcript)>/gi, '[tag removed]')}\n</${tag}>`;

const LABELS = {
  hr: 'HR',
  technical: 'Technical',
  behavioral: 'Behavioral',
  mixed: 'Mixed (HR + Technical + Behavioral)',
  fresher: 'Fresher (0 years)',
  junior: 'Junior (0-2 years)',
  intermediate: 'Intermediate (2-5 years)',
  experienced: 'Experienced (5+ years)',
};

module.exports = { fence, LABELS };
