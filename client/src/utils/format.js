export function scoreTone(score) {
  if (typeof score !== 'number') return { hex: '#a3a9b5', hex2: '#a3a9b5', text: 'text-slate-500', bg: 'bg-slate-100', badge: 'slate', label: 'N/A' };
  if (score >= 80) return { hex: '#13875c', hex2: '#13875c', text: 'text-emerald-700', bg: 'bg-emerald-50', badge: 'green', label: 'Strong' };
  if (score >= 60) return { hex: '#2f57e4', hex2: '#2f57e4', text: 'text-brand-700', bg: 'bg-brand-50', badge: 'sky', label: 'Good' };
  if (score >= 40) return { hex: '#c27606', hex2: '#c27606', text: 'text-amber-700', bg: 'bg-amber-50', badge: 'amber', label: 'Needs work' };
  return { hex: '#c2412d', hex2: '#c2412d', text: 'text-red-700', bg: 'bg-red-50', badge: 'red', label: 'Weak' };
}

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

export const LABELS = {
  hr: 'HR',
  technical: 'Technical',
  behavioral: 'Behavioral',
  mixed: 'Mixed',
  situational: 'Situational',
  fresher: 'Fresher',
  junior: 'Junior',
  intermediate: 'Intermediate',
  experienced: 'Experienced',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  not_ready: 'Not ready yet',
  needs_practice: 'Needs practice',
  almost_ready: 'Almost ready',
  ready: 'Interview ready',
};

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
