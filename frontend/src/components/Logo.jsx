/**
 * Hometown Hub brand mark: a house nested inside a location pin, symbolizing
 * "your hometown" (place) + "your hub" (a home base to return to). Built as
 * inline SVG (not an image asset) so it scales crisply and inherits the
 * brand gradient defined here rather than depending on external files.
 */
export default function Logo({ size = 32, showWordmark = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hh-mark-gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#358f65" />
            <stop offset="1" stopColor="#1f5c41" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#hh-mark-gradient)" />
        {/* Location pin */}
        <path
          d="M20 8.5c-5.05 0-8.75 3.77-8.75 8.36 0 6.1 8.75 14.9 8.75 14.9s8.75-8.8 8.75-14.9c0-4.59-3.7-8.36-8.75-8.36Z"
          fill="white"
        />
        {/* House glyph nested inside the pin */}
        <path d="M20 12.8 14.7 17.4v6.3h3.1v-3.9h4.4v3.9h3.1v-6.3L20 12.8Z" fill="#1f5c41" />
        {/* Accent spark - a small connection dot, the "hub" motif */}
        <circle cx="29.5" cy="10.5" r="2.6" fill="#e08e2b" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight text-neutral-900">
          Hometown<span className="text-brand-600">Hub</span>
        </span>
      )}
    </span>
  );
}
