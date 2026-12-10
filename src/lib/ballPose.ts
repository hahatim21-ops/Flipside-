import { gsap, ScrollTrigger } from './gsap';
import { ballRef, resolveBall, type BallState } from './ballState';

type Pose = Partial<Pick<BallState, 'approach' | 'hide' | 'flavIn' | 'flavOut' | 'rotY' | 'open' | 'band' | 'foil'>>;

const SHUT = { rotY: 0, open: 0, band: 0, foil: 0 };
const OPEN = { rotY: Math.PI, open: 1, band: 1, foil: 1 };
export const POSE = {
  hero: { approach: 0, hide: 0, flavIn: 0, flavOut: 0, ...SHUT },
  twist: { approach: 1, hide: 0, flavIn: 0, flavOut: 0, ...OPEN },
  hidden: { approach: 1, hide: 1, flavIn: 0, flavOut: 0, ...OPEN },
  flavours: { approach: 1, hide: 1, flavIn: 1, flavOut: 0, ...OPEN },
  after: { approach: 1, hide: 1, flavIn: 1, flavOut: 1, ...OPEN },
} satisfies Record<string, Pose>;

/** Reduced motion: no scrubbing, the ball simply fades between poses. */
export function applyPose(pose: Pose) {
  const stage = document.querySelector('.stage');
  gsap
    .timeline({ overwrite: true })
    .to(stage, { autoAlpha: 0, duration: 0.2, ease: 'power1.out' })
    .add(() => {
      Object.assign(ballRef.current, pose);
    })
    .to(stage, {
      autoAlpha: () => (resolveBall(ballRef.current).scale > 0.002 ? 1 : 0),
      duration: 0.35,
      ease: 'power1.out',
    });
}

export function reducedPose(trigger: Element, pose: Pose) {
  return ScrollTrigger.create({
    trigger,
    start: 'top 55%',
    end: 'bottom 45%',
    onToggle: (self) => self.isActive && applyPose(pose),
  });
}
