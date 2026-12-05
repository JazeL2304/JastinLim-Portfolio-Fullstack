import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/motion';

const roll = { duration: 0.5, ease: 'power3.out', stagger: 0.02, overwrite: 'auto' };

// Hover text roll. Each letter is a column holding the glyph twice inside a one-line clip;
// hovering the closest link, button or [data-roll-host] (a card or tag that is not a link) lifts every column by one line (staggered), so the copy rolls in
// from below, and leaving rolls it back. Words stay separate so long labels can still wrap.
// Screen readers get the plain text; the split letters are aria-hidden.
// Reduced motion: no movement, the letters only switch to `alt` colour.
function RollText({ text, alt = '#FF3300', className = '' }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const root = ref.current;
      const host = root.closest('a, button, [data-roll-host]') || root.parentElement;
      const cols = root.querySelectorAll('[data-roll-col]');

      const enter = () => {
        if (prefersReducedMotion()) root.setAttribute('data-roll-on', '');
        else gsap.to(cols, { yPercent: -50, ...roll });
      };
      const leave = () => {
        root.removeAttribute('data-roll-on');
        gsap.to(cols, { yPercent: 0, ...roll });
      };

      host.addEventListener('pointerenter', enter);
      host.addEventListener('pointerleave', leave);
      host.addEventListener('focus', enter);
      host.addEventListener('blur', leave);
      return () => {
        host.removeEventListener('pointerenter', enter);
        host.removeEventListener('pointerleave', leave);
        host.removeEventListener('focus', enter);
        host.removeEventListener('blur', leave);
      };
    },
    { scope: ref, dependencies: [text] },
  );

  const words = text.split(' ');

  return (
    <span
      ref={ref}
      className={`transition-colors duration-150 data-[roll-on]:text-[var(--roll-alt)] ${className}`}
      style={{ '--roll-alt': alt }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-flex h-[1lh] overflow-hidden align-top">
              {[...word].map((ch, i) => (
                <span key={i} data-roll-col className="inline-flex flex-col">
                  <span>{ch}</span>
                  <span>{ch}</span>
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

export default RollText;
