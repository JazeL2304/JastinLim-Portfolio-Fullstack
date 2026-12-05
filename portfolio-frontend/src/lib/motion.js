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

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, DrawSVGPlugin, SplitText, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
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
// Disabled entirely when the user prefers reduced motion. `enabled` pauses scrolling (e.g. during the loader).
export function useSmoothScroll(enabled = true) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    const instance = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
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
}

export { gsap, ScrollTrigger, Draggable, InertiaPlugin, DrawSVGPlugin, SplitText, useGSAP };
