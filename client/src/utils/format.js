export function scoreTone(score) {
  if (typeof score !== 'number') return { hex: '#64748b', hex2: '#475569', text: 'text-slate-400', badge: 'slate', label: 'N/A' };
  if (score >= 80) return { hex: '#34d399', hex2: '#22c3a6', text: 'text-emerald-300', badge: 'green', label: 'Excellent' };
  if (score >= 60) return { hex: '#9b87ff', hex2: '#7cb4ff', text: 'text-brand-300', badge: 'indigo', label: 'Good' };
  if (score >= 40) return { hex: '#f2b84b', hex2: '#e8a33d', text: 'text-amber-300', badge: 'amber', label: 'Needs work' };
  return { hex: '#f87191', hex2: '#e85d7d', text: 'text-rose-300', badge: 'red', label: 'Weak' };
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
