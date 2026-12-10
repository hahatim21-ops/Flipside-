// Splits section setup into one short task per section, in page order, so the
// page never runs one long blocking task while the preloader plays.
// ScrollTriggers are still created top-to-bottom; one refresh runs at the end.
import { gsap, ScrollTrigger } from './gsap';

type Context = ReturnType<typeof gsap.context>;

type Setup = () => void | (() => void);
const queue: Array<() => void> = [];
let running = false;

const channel = typeof MessageChannel !== 'undefined' ? new MessageChannel() : null;
const nextTask = (fn: () => void) => {
  if (channel) {
    channel.port1.onmessage = () => fn();
    channel.port2.postMessage(0);
  } else setTimeout(fn, 0);
};

function pump() {
  const job = queue.shift();
  job?.();
  if (queue.length) nextTask(pump);
  else {
    running = false;
    requestRefresh();
  }
}

/** Run `setup` inside the useGSAP context, in its own task. Returns the cleanup for useGSAP. */
export function deferSetup(ctx: Context, setup: Setup) {
  let cleanup: void | (() => void);
  let cancelled = false;
  const job = () => {
    if (cancelled) return;
    ctx.add(() => {
      cleanup = setup();
    });
  };
  queue.push(job);
  if (!running) {
    running = true;
    nextTask(pump);
  }
  return () => {
    cancelled = true;
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
    if (typeof cleanup === 'function') cleanup();
  };
}

let refreshTimer = 0;
/** One ScrollTrigger.refresh() for any burst of requests (fonts, 3D ready, reveal). */
export function requestRefresh() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    // While the preloader is up nobody can scroll; the reveal asks for the one refresh that matters.
    if (document.documentElement.classList.contains('is-loading')) return;
    if (!running) ScrollTrigger.refresh();
  }, 120);
}
