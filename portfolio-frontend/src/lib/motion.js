import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// false: every visitor gets the full motion, whatever their OS "reduce motion" setting says.
// true: honour prefers-reduced-motion again (static fallbacks, no Lenis, no pins).
export const RESPECT_REDUCED_MOTION = false;

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, DrawSVGPlugin, SplitText, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

// anticipatePin makes up for native scrolling that runs ahead of the main thread. With Lenis (mouse
// wheel, desktop) scroll and ScrollTrigger update in the same frame, and anticipating only pins a
// section early: it jumps up to the top before it gets there (about 20px on a slow wheel, 100px+ on a
// fast one). Touch-only devices scroll natively, so they keep it.
export const ANTICIPATE_PIN = ScrollTrigger.isTouch === 1 ? 1 : 0;

const OS_REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

// Media queries for gsap.matchMedia. With the OS setting ignored, "motion" always matches and "reduced" never does.
export const MOTION_OK_QUERY = RESPECT_REDUCED_MOTION ? '(prefers-reduced-motion: no-preference)' : 'all';
export const REDUCED_MOTION_QUERY = RESPECT_REDUCED_MOTION ? OS_REDUCED_QUERY : 'not all';

export function prefersReducedMotion() {
  return RESPECT_REDUCED_MOTION && typeof window !== 'undefined' && window.matchMedia(OS_REDUCED_QUERY).matches;
}

// CSS reads the same switch: <html data-motion="reduce"> drives the motion-safe / motion-reduce variants
// and the reduced-motion rules in index.css, instead of @media (prefers-reduced-motion).
if (typeof window !== 'undefined') {
  const syncMotionAttr = () => {
    if (prefersReducedMotion()) document.documentElement.dataset.motion = 'reduce';
    else delete document.documentElement.dataset.motion;
  };
  syncMotionAttr();
  if (RESPECT_REDUCED_MOTION) window.matchMedia(OS_REDUCED_QUERY).addEventListener('change', syncMotionAttr);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    if (!RESPECT_REDUCED_MOTION) return undefined;
    const mq = window.matchMedia(OS_REDUCED_QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

let lenis = null;

export function getLenis() {
  return lenis;
}

// Scrolls to a target (selector, element or y) through Lenis when active, natively otherwise.
export function scrollToTarget(target, options = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: 0, ...options });
    return;
  }
  const offset = options.offset || 0;
  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (el) {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset });
  }
}

// Smooth scroll driven by gsap.ticker so Lenis and ScrollTrigger share one frame loop.
// Disabled entirely only when reduced motion is respected and requested. `enabled` pauses scrolling (e.g. during the loader).
export function useSmoothScroll(enabled = true) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    // Lenis checks the OS setting on its own too; tie it to the same switch.
    const instance = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true, respectReducedMotion: RESPECT_REDUCED_MOTION });
    const update = (time) => instance.raf(time * 1000);

    instance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    lenis = instance;

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      if (lenis === instance) lenis = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (lenis) {
      if (enabled) lenis.start();
      else lenis.stop();
    }
    if (enabled) ScrollTrigger.refresh();
  }, [enabled, reduced]);

  // Web fonts change text heights: measure the pins again once, when they are ready.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);
}

export { gsap, ScrollTrigger, Draggable, InertiaPlugin, DrawSVGPlugin, SplitText, useGSAP };
