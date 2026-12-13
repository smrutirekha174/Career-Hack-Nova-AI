export function scoreTone(score) {
  if (typeof score !== 'number') return { hex: '#52525b', hex2: '#52525b', text: 'text-zinc-500', badge: 'slate', label: 'N/A' };
  if (score >= 80) return { hex: '#34d399', hex2: '#34d399', text: 'text-emerald-400', badge: 'green', label: 'Strong' };
  if (score >= 60) return { hex: '#6f9afa', hex2: '#6f9afa', text: 'text-zinc-200', badge: 'slate', label: 'Good' };
  if (score >= 40) return { hex: '#f5b14a', hex2: '#f5b14a', text: 'text-amber-400', badge: 'amber', label: 'Needs work' };
  return { hex: '#f87171', hex2: '#f87171', text: 'text-red-400', badge: 'red', label: 'Weak' };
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
