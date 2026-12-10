// The 3D ball reads this object every frame; GSAP tweens it directly.
// No React state is involved, so scrubbing never triggers a re-render.
//
// Each scroll-driven value below is owned by exactly ONE ScrollTrigger. The
// ball's on-screen pose is then resolved from all of them (resolveBall), so the
// result is identical whichever order the triggers update in, even when the
// user jumps straight from the footer to the top.
import type { MQConditions } from './gsap';

export type RGB = { r: number; g: number; b: number };

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

export interface BallLayout {
  heroX: number;
  heroY: number;
  twistY: number;
  flavX: number;
  flavY: number;
  /** Ball width as a fraction of the viewport width (capped by height). */
  wFrac: number;
}

export interface BallState {
  L: BallLayout;
  /** Intro size multiplier (preloader reveal). */
  intro: number;
  /** Idle float, in ball radii. */
  floatY: number;
  /** Cursor tilt, -1..1. */
  tiltX: number;
  tiltY: number;

  /** Hero -> twist glide (Twist section). */
  approach: number;
  /** Shrinks away as "2 + 2" arrives. */
  hide: number;
  /** Rises in and re-seals with the flavour picker. */
  flavIn: number;
  /** Leaves with the flavour picker. */
  flavOut: number;

  /** Owned by the pinned twist timeline. */
  rotY: number;
  open: number;
  band: number;
  foil: number;

  /** Bottom shell colour (sRGB, 0..1). */
  bottom: RGB;
  /** Flavour liquid colour (sRGB, 0..1). */
  liquid: RGB;
}

export const SAGE_500 = '#8A9A74';

/** Where the ball sits in each scene, per breakpoint. */
export function ballLayout(c: Partial<MQConditions>): BallLayout {
  if (c.isPhone) return { heroX: 0, heroY: -0.25, twistY: 0.05, flavX: 0, flavY: 0.27, wFrac: 0.56 };
  if (c.isTablet) return { heroX: 0.22, heroY: -0.04, twistY: 0, flavX: 0, flavY: 0.2, wFrac: 0.4 };
  return { heroX: 0.21, heroY: -0.02, twistY: 0, flavX: -0.22, flavY: 0, wFrac: 0.34 };
}

export const ballRef: { current: BallState } = {
  current: {
    L: ballLayout({ isDesktop: true }),
    intro: 0,
    floatY: 0,
    tiltX: 0,
    tiltY: 0,
    approach: 0,
    hide: 0,
    flavIn: 0,
    flavOut: 0,
    rotY: 0,
    open: 0,
    band: 0,
    foil: 0,
    bottom: hexToRgb(SAGE_500),
    liquid: hexToRgb('#EBD9A8'),
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Pure function of the state above: where the ball is and how open it is. */
export function resolveBall(b: BallState) {
  const L = b.L;
  if (b.flavIn > 0.0001) {
    const s = b.flavIn;
    const out = b.flavOut;
    return {
      x: L.flavX,
      y: L.flavY - 1 + s + out,
      scale: s * (1 - out ** 4) * b.intro,
      rotY: b.rotY + s * Math.PI,
      open: b.open * (1 - s),
      band: b.band * (1 - s),
      foil: b.foil * (1 - s),
    };
  }
  return {
    x: lerp(L.heroX, 0, b.approach),
    y: lerp(L.heroY, L.twistY, b.approach) + 0.38 * b.hide,
    scale: (1 - b.hide) * b.intro,
    rotY: b.rotY,
    open: b.open,
    band: b.band,
    foil: b.foil,
  };
}

export const ballVisible = (b: BallState) => resolveBall(b).scale > 0.002;
