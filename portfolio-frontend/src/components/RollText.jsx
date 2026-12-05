import { Fragment, useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/motion';

// expo.out matches cubic-bezier(0.19, 1, 0.22, 1). overwrite: true kills any running roll on the same
// letters, so a quick in/out always ends on a full position (0% or -100%), never half way.
const ROLL = { duration: 0.5, ease: 'expo.out', stagger: 0.02, overwrite: true };

// Hover text roll (Lando technique). Each letter is an inline-block whose copy is its own text-shadow,
// exactly one line-height below it; each word clips to one line (.roll-word / .roll-char in index.css).
// Hovering the closest link, button or [data-roll-host] moves every letter up by 100% (staggered) so the
// shadow copy lands exactly where the letter was; leaving moves them back to 0%. Words stay separate so
// long labels can still wrap. Screen readers get the plain text; the letters are aria-hidden.
// Colour comes from the host's own styles (the copy follows it through currentColor).
function RollText({ text, className = '' }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const root = ref.current;
      const host = root.closest('a, button, [data-roll-host]') || root.parentElement;
      const chars = root.querySelectorAll('[data-roll-char]');

      const enter = () => {
        if (!prefersReducedMotion()) gsap.to(chars, { yPercent: -100, ...ROLL });
      };
      const leave = () => gsap.to(chars, { yPercent: 0, ...ROLL });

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
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 && ' '}
            <span className="roll-word">
              {[...word].map((ch, j) => (
                <span key={j} data-roll-char className="roll-char">
                  {ch}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}

export default RollText;
