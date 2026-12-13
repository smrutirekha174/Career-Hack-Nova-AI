'use strict';
/** Canned AI outputs — used ONLY in tests to simulate the Gemini service. */
const analysis = {
  overallScore: 72,
  summary: 'Solid early-career resume with relevant internship.',
  atsCompatibility: { score: 80, assessment: 'Standard headings.', issues: ['No LinkedIn URL'] },
  structure: { score: 75, assessment: 'Clear sections.', suggestions: ['Move skills below summary'] },
  skills: { score: 70, assessment: 'Good web stack.', technicalSkills: ['Node.js', 'React'], softSkills: [], gaps: ['Docker'] },
  experience: { score: 70, assessment: 'One internship with metrics.', suggestions: [] },
  education: { score: 85, assessment: 'Clear.', suggestions: [] },
  formatting: { score: 70, assessment: 'Readable.', suggestions: ['Consistent date format'] },
  missingInformation: ['LinkedIn'],
  weakBulletPoints: [{ original: 'Campus Events App', issue: 'No impact', improved: 'Built Campus Events App used by 500+ students' }],
  recommendations: [{ priority: 'high', title: 'Add LinkedIn', detail: 'Recruiters expect it.' }],
};

const tailor = {
  matchScore: 64,
  matchSummary: 'Good backend match; missing cloud.',
  jobKeywords: ['Node.js', 'AWS'],
  matchedKeywords: ['Node.js'],
  missingKeywords: ['AWS'],
  tailoredSummary: 'Backend-focused CS student with Node.js internship.',
  tailoredResume: 'Smruti Rekha Nayak\nsmruti.nayak@example.com\nSUMMARY\nBackend-focused CS student with Node.js internship experience building REST APIs.\nSKILLS\n- Node.js, Express',
  keyChanges: [{ section: 'Summary', change: 'Refocused on backend', reason: 'Job is backend' }],
  improvedBullets: [],
  suggestionsRequiringVerification: [{ suggestion: 'If you have used AWS, add it', reason: 'Job requires AWS' }],
  improvementSuggestions: ['Quantify project impact'],
};

const questions = (n) => ({
  questions: Array.from({ length: n }, (_, i) => ({ text: `Question number ${i + 1} about Node.js?`, category: 'technical', focus: 'Node.js' })),
});

const evaluation = {
  score: 70,
  relevance: 80,
  clarity: 65,
  technicalApplicable: true,
  technicalCorrectness: 70,
  communication: 68,
  summary: 'You explained the event loop correctly.',
  strengths: ['Correct core idea'],
  missingPoints: ['Microtasks'],
  improvements: ['Give an example'],
  improvedAnswer: 'The event loop ... [your example]',
};

const summary = {
  readinessLevel: 'almost_ready',
  readinessExplanation: 'Mostly solid.',
  summary: 'Good fundamentals.',
  strengths: ['Fundamentals'],
  weaknesses: ['Depth'],
  recommendations: ['Practice system design'],
  topicsToStudy: ['Event loop'],
};

module.exports = { analysis, tailor, questions, evaluation, summary };
