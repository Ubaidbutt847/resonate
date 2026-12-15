function makeChips(reasons = {}, topic) {
  const chips = [];
  const primaryTopic = reasons.primaryTopic || topic;
  if (typeof reasons.interest === 'number' && reasons.interest > 0.2 && primaryTopic) chips.push(`Matches ${primaryTopic}`);
  if (typeof reasons.fresh === 'number' && reasons.fresh > 0.5) chips.push('Fresh');
  if ((reasons.trending ?? reasons.trend ?? 0) > 0) chips.push('Trending');
  if (reasons.discovery) chips.push('Discovery');
  if (typeof reasons.creator === 'number' && reasons.creator > 0) chips.push('Creator Affinity');
  if (typeof reasons.quality === 'number' && reasons.quality >= 0.7) chips.push('Top Quality');
  if (chips.length < 2) chips.push('Balanced Pick');
  if (chips.length < 2) chips.push('Fresh Pick');
  return chips;
}

function chipStyle(chip) {
  if (chip.startsWith('Matches')) return 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200';
  if (chip === 'Fresh' || chip === 'Fresh Pick') return 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200';
  if (chip === 'Trending') return 'border-purple-400/35 bg-purple-500/15 text-purple-200';
  if (chip === 'Top Quality') return 'border-indigo-400/35 bg-indigo-500/15 text-indigo-200';
  return 'border-sky-400/35 bg-sky-500/15 text-sky-200';
}

export default function ReasonChips({ reasons, topic }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {makeChips(reasons, topic).map((chip) => (
        <span key={chip} className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${chipStyle(chip)}`}>
          {chip}
        </span>
      ))}
    </div>
  );
}
