import { useId } from 'react';

// Wide repeating wave: two periods of 220 so translating by -220 loops seamlessly.
const WAVE = 'M0 8 Q27.5 0 55 8 T110 8 T165 8 T220 8 T275 8 T330 8 T385 8 T440 8 V320 H0 Z';

export const LEVEL = { milk: 168, coffee: 122, flavour: 92 };

function Liquid({ name, level, fill }: { name: string; level: number; fill: string }) {
  return (
    <g transform={`translate(0 ${level})`}>
      <g className={`g-fill g-${name}`}>
        <g className="g-wave">
          <path d={WAVE} fill={fill} />
        </g>
      </g>
    </g>
  );
}

/**
 * A tumbler drawn in SVG. Liquids are clipped to the glass and rise by
 * animating `y` on .g-fill; waves loop by animating `x` on .g-wave.
 */
export function Glass({
  layers,
  ice = false,
  flavour = '#EBD9A8',
  base = '#F7F1E6',
  className = '',
  label,
}: {
  layers: Array<'milk' | 'coffee' | 'flavour'>;
  ice?: boolean;
  flavour?: string;
  base?: string;
  className?: string;
  label: string;
}) {
  const id = `gl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg className={`glass ${className}`} viewBox="0 0 220 300" role="img" aria-label={label}>
      <defs>
        <clipPath id={`${id}-in`}>
          <path d="M44 40H176L164 262Q162 276 148 276H72Q58 276 56 262Z" />
        </clipPath>
        <linearGradient id={`${id}-shine`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.82" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="284" rx="66" ry="7" fill="#23130C" opacity="0.12" />
      <g clipPath={`url(#${id}-in)`}>
        <rect x="0" y="0" width="220" height="300" fill="#ffffff" opacity="0.35" />
        {layers.includes('flavour') && <Liquid name="flavour" level={LEVEL.flavour} fill={flavour} />}
        {layers.includes('coffee') && <Liquid name="coffee" level={LEVEL.coffee} fill="#5A331E" />}
        {layers.includes('milk') && <Liquid name="milk" level={LEVEL.milk} fill={base} />}
        {layers.includes('flavour') && (
          <path
            className="g-swirl"
            d="M110 200c-20 0-30-14-22-28s34-16 44 2-6 40-30 40-46-22-40-46 36-40 62-30"
            fill="none"
            stroke={flavour}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.9"
          />
        )}
        {ice && (
          <g className="g-ice" fill="#ffffff" fillOpacity="0.45" stroke="#ffffff" strokeWidth="1.75">
            <rect className="g-cube" x="70" y="118" width="34" height="34" rx="7" transform="rotate(-12 87 135)" />
            <rect className="g-cube" x="112" y="128" width="32" height="32" rx="7" transform="rotate(10 128 144)" />
            <rect className="g-cube" x="90" y="160" width="30" height="30" rx="7" transform="rotate(4 105 175)" />
          </g>
        )}
        <rect x="0" y="0" width="220" height="300" fill={`url(#${id}-shine)`} />
      </g>
      <path
        d="M44 40H176L164 262Q162 276 148 276H72Q58 276 56 262Z"
        fill="none"
        stroke="#3B2418"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M54 54 64 250" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Half of the ball, drawn flat, cut face up (rotate to pour). */
export function HalfShell({ tone, className = '' }: { tone: 'brown' | 'sage' | string; className?: string }) {
  const fill = tone === 'brown' ? '#6B4226' : tone === 'sage' ? '#8A9A74' : tone;
  return (
    <svg className={`half ${className}`} viewBox="0 0 100 60" aria-hidden="true">
      <path d="M6 8h88a44 44 0 0 1-88 0z" fill={fill} />
      <path d="M6 8a44 44 0 0 0 88 0" fill="none" stroke="#23130C" strokeOpacity="0.18" strokeWidth="1.75" />
      <rect x="5" y="5" width="90" height="7" rx="2.5" fill="#4F5D3F" />
      <ellipse cx="50" cy="8.5" rx="40" ry="3" fill="#cfd3d6" />
    </svg>
  );
}
