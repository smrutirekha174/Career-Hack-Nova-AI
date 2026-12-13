/**
 * Renders an AI-written summary as an editorial lead: the first sentence in serif,
 * the rest as comfortable body text. Long summaries stay readable instead of
 * becoming a wall of large type.
 */
export default function Lead({ text, label = 'Summary' }) {
  const t = (text || '').trim();
  const m = t.match(/^(.{20,260}?[.!?])\s+(?=[A-Z0-9“"(])/);
  const first = m ? m[1] : t;
  const rest = m ? t.slice(m[0].length).trim() : '';
  return (
    <div className="max-w-[68ch]">
      {label && <p className="eyebrow mb-3">{label}</p>}
      <p className="display text-[21px] leading-[1.35] sm:text-[22px]">{first}</p>
      {rest && <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">{rest}</p>}
    </div>
  );
}
