// Custom line icons, 1.75px stroke, drawn for Flipside. No icon library.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 24, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconBag = (p: P) => (
  <Base {...p}>
    <path d="M5 8.5h14l-1.1 11a1.6 1.6 0 0 1-1.6 1.5H7.7a1.6 1.6 0 0 1-1.6-1.5z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </Base>
);

export const IconArrow = (p: P) => (
  <Base {...p}>
    <path d="M4 12h15" />
    <path d="M13.5 6.5 19 12l-5.5 5.5" />
  </Base>
);

export const IconArrowDown = (p: P) => (
  <Base {...p}>
    <path d="M12 4v15" />
    <path d="M6.5 13.5 12 19l5.5-5.5" />
  </Base>
);

export const IconTwist = (p: P) => (
  <Base {...p}>
    <path d="M4.5 11a7.5 7.5 0 0 1 15 0" />
    <path d="M19.5 13a7.5 7.5 0 0 1-15 0" />
    <path d="M17 7.6 19.6 11l-3.6.6" />
    <path d="M7 16.4 4.4 13l3.6-.6" />
  </Base>
);

export const IconPour = (p: P) => (
  <Base {...p}>
    <path d="M6 10h12l-1.4 9.4a1.8 1.8 0 0 1-1.8 1.6H9.2a1.8 1.8 0 0 1-1.8-1.6z" />
    <path d="M12 2.5c0 2-1.6 2.6-1.6 4.2a1.6 1.6 0 0 0 3.2 0c0-1.6-1.6-2.2-1.6-4.2" />
    <path d="M7.4 14.5c1.6-.8 3.2.8 4.6 0s3-.8 4.6 0" />
  </Base>
);

export const IconStir = (p: P) => (
  <Base {...p}>
    <path d="M5 10h14l-1.4 9.4a1.8 1.8 0 0 1-1.8 1.6H8.2a1.8 1.8 0 0 1-1.8-1.6z" />
    <path d="M14.5 2.5 12 14" />
    <path d="M9 15.5c1.4 1.3 4.6 1.3 6 0" />
  </Base>
);

export const IconPin = (p: P) => (
  <Base {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.4" />
  </Base>
);

export const IconClose = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const IconRestart = (p: P) => (
  <Base {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" />
    <path d="M4.5 4.5v4h4" />
  </Base>
);

export const IconChevron = ({ dir = 'right', ...p }: P & { dir?: 'left' | 'right' }) => (
  <Base {...p}>{dir === 'right' ? <path d="M9.5 5.5 16 12l-6.5 6.5" /> : <path d="M14.5 5.5 8 12l6.5 6.5" />}</Base>
);

/* Property-rights card glyphs */
export const IconWordmark = (p: P) => (
  <Base {...p}>
    <rect x="3" y="6" width="18" height="12" rx="3" />
    <path d="M7 10h3M8.5 10v4.5M13 14.5V10l1.8 2.6L16.6 10v4.5" />
  </Base>
);
export const IconQuote = (p: P) => (
  <Base {...p}>
    <path d="M4.5 17.5c2.6-.6 4-2.6 4-5.6V7H4.5v5h3" />
    <path d="M14 17.5c2.6-.6 4-2.6 4-5.6V7h-4v5h3" />
  </Base>
);
export const IconSphere = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17" />
    <path d="M3.8 13.6h16.4" />
    <path d="M10 20.3h4" />
  </Base>
);
export const IconHills = (p: P) => (
  <Base {...p}>
    <path d="M2.5 19.5 9 10l4 5.5 2.6-3.5 5.9 7.5z" />
    <circle cx="16.5" cy="6" r="2" />
  </Base>
);
export const IconBrush = (p: P) => (
  <Base {...p}>
    <path d="M20 4.5 11 13.5" />
    <path d="M10.8 13.2c-2.6-.4-4.6 1.2-4.6 3.6 0 1.4-1 2.3-2.2 2.7 4 1.4 8.2.3 8.4-3.6" />
  </Base>
);
export const IconLock = (p: P) => (
  <Base {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
    <path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" />
    <path d="M12 14.4v2.4" />
  </Base>
);
