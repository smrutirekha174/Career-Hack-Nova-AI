export function scoreTone(score) {
  if (typeof score !== 'number') return { hex: '#94a3b8', hex2: '#94a3b8', text: 'text-slate-500', badge: 'slate', label: 'N/A' };
  if (score >= 80) return { hex: '#0f9f6e', hex2: '#0f9f6e', text: 'text-emerald-700', badge: 'green', label: 'Strong' };
  if (score >= 60) return { hex: '#2f6bdc', hex2: '#2f6bdc', text: 'text-slate-900', badge: 'slate', label: 'Good' };
  if (score >= 40) return { hex: '#d97706', hex2: '#d97706', text: 'text-amber-700', badge: 'amber', label: 'Needs work' };
  return { hex: '#dc2626', hex2: '#dc2626', text: 'text-red-600', badge: 'red', label: 'Weak' };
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
