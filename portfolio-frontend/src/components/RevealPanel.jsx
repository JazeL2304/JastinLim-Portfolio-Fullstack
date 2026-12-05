import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, scrollToTarget } from '../lib/motion';

const NAV_HEIGHT = 64;

// Panel under a row of folders. Opening grows its height and staggers in [data-reveal-item] children;
// switching keys plays the old content out before the new one comes in; closing reverses.
// Reduced motion: a 0.15s fade only.
function RevealPanel({ id, activeKey, render }) {
  const wrapRef = useRef(null);
  const [shownKey, setShownKey] = useState(activeKey);
  const fromHeight = useRef(0);
  const tlRef = useRef(null);

  // Exit: the requested key differs from what is on screen.
  useLayoutEffect(() => {
    if (activeKey === shownKey) return;
    const el = wrapRef.current;
    tlRef.current?.kill();
    fromHeight.current = el.offsetHeight;
    if (shownKey == null) {
      setShownKey(activeKey);
      return;
    }

    const reduced = prefersReducedMotion();
    const tl = gsap.timeline({
      onComplete: () => {
        fromHeight.current = el.offsetHeight;
        setShownKey(activeKey);
      },
    });
    if (reduced) {
      tl.to(el.firstElementChild, { autoAlpha: 0, duration: 0.15 });
      if (activeKey == null) tl.set(el, { height: 0 });
    } else {
      tl.to(el.querySelectorAll('[data-reveal-item]'), { autoAlpha: 0, y: 12, duration: 0.2, stagger: 0.02, ease: 'power2.in' });
      if (activeKey == null) tl.to(el, { height: 0, duration: 0.4, ease: 'power3.inOut' });
    }
    tlRef.current = tl;
  }, [activeKey, shownKey]);

  // Enter: new content is in the DOM.
  useLayoutEffect(() => {
    if (shownKey == null) return undefined;
    const el = wrapRef.current;
    const opening = fromHeight.current === 0;
    const tl = gsap.timeline();

    if (prefersReducedMotion()) {
      gsap.set(el, { clearProps: 'height' });
      tl.fromTo(el.firstElementChild, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 });
    } else {
      tl.fromTo(el, { height: fromHeight.current }, { height: 'auto', duration: 0.45, ease: 'power3.inOut', clearProps: 'height' });
      tl.fromTo(
        el.querySelectorAll('[data-reveal-item]'),
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power3.out' },
        '-=0.2',
      );
    }
    tlRef.current = tl;

    // Bring a freshly opened panel into view when it starts below the fold (stacked folders on phones).
    if (opening && el.getBoundingClientRect().top > window.innerHeight * 0.7) {
      scrollToTarget(el, { offset: -NAV_HEIGHT - 24 });
    }
    return () => tl.kill();
  }, [shownKey]);

  return (
    <div ref={wrapRef} id={id} className="overflow-hidden" aria-live="polite">
      {shownKey != null && <div className="pb-3 pr-3 pt-12">{render(shownKey)}</div>}
    </div>
  );
}

export default RevealPanel;
