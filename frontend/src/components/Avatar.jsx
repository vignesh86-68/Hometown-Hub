const PALETTE = [
  ['#dcf0e3', '#1f5c41'], // brand tones
  ['#fde8cc', '#9a5b12'], // amber
  ['#dbeafe', '#1e40af'], // blue
  ['#fce7f3', '#9d174d'], // pink
  ['#e0e7ff', '#3730a3'], // indigo
  ['#fee2e2', '#991b1b'], // red
  ['#d1fae5', '#065f46'], // emerald
];

// Deterministic so the same person always gets the same color, without storing one
function colorFor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initialsFor(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
};

export default function Avatar({ name, size = 'sm', className = '' }) {
  const [bg, fg] = colorFor(name || '?');
  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${SIZES[size]} ${className}`}
      style={{ backgroundColor: bg, color: fg }}
      title={name}
    >
      {initialsFor(name)}
    </span>
  );
}
