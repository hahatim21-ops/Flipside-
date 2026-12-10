import { useId } from 'react';

/** Flat two-tone ball used in 2D scenes (pack, game, marquee, shop). */
export function BallGlyph({
  size = 40,
  bottom = '#8A9A74',
  className = '',
  title,
}: {
  size?: number;
  bottom?: string;
  className?: string;
  title?: string;
}) {
  const id = `bg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={`${id}-s`} cx="35%" cy="28%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </radialGradient>
      </defs>
      <path d="M6 50a44 44 0 0 1 88 0z" fill="#6B4226" />
      <path d="M6 50h88a44 44 0 0 1-88 0z" fill={bottom} />
      <circle cx="50" cy="50" r="44" fill={`url(#${id}-s)`} />
      <rect x="5" y="46" width="90" height="8" rx="2.5" fill="#4F5D3F" />
      <rect x="40" y="91" width="20" height="4" rx="2" fill="#4F5D3F" opacity="0.8" />
    </svg>
  );
}
