import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../lib/motion';

// Contextual neubrutalism cursor (mounted by App only for a fine pointer).
// - default: 10px orange square with a hard black shadow, trailing the pointer (quickTo, 0.25s)
// - [data-cursor="LABEL"]: a black label with the text, scaled and faded in
// - other links and buttons: a 28px transparent square with a black border
// - text fields and [data-cursor-hide] (the hero photo): hidden, the native text cursor shows in fields
// - mouse down: scale 0.8 until mouse up
// It never takes pointer events. The native cursor is hidden through html.has-custom-cursor (index.css).
const TEXT_FIELDS = 'input, textarea, [contenteditable="true"]';
const LINKS = 'a, button, [role="button"], label, summary, select';
const T = { duration: 0.25, ease: 'power3.out', overwrite: 'auto' };

const BOX = {
  default: { width: 10, height: 10, backgroundColor: 'rgba(255, 51, 0, 1)', borderWidth: 0, boxShadow: '3px 3px 0px #000', autoAlpha: 1, scale: 1 },
  // A black border alone would vanish on the black sections, so the link square keeps an orange hard shadow.
  link: { width: 28, height: 28, backgroundColor: 'rgba(255, 51, 0, 0)', borderWidth: 2, boxShadow: '3px 3px 0px #FF3300', autoAlpha: 1, scale: 1 },
  off: { autoAlpha: 0, scale: 0.4 },
};

function resolve(el) {
  if (!el || !el.closest) return ['default'];
  if (el.closest(TEXT_FIELDS) || el.closest('[data-cursor-hide]')) return ['hidden'];
  const tagged = el.closest('[data-cursor]');
  if (tagged) return ['label', tagged.dataset.cursor];
  if (el.closest(LINKS)) return ['link'];
  return ['default'];
}

function CustomCursor() {
  const rootRef = useRef(null);
  const pressRef = useRef(null);
  const boxRef = useRef(null);
  const labelRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const press = pressRef.current;
    const box = boxRef.current;
    const label = labelRef.current;
    const html = document.documentElement;
    html.classList.add('has-custom-cursor');

    gsap.set([box, label], { xPercent: -50, yPercent: -50 });
    gsap.set(box, BOX.default);
    gsap.set(label, { autoAlpha: 0, scale: 0.6 });
    gsap.set(root, { autoAlpha: 0 });

    const xTo = gsap.quickTo(root, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(root, 'y', { duration: 0.25, ease: 'power3.out' });

    let mode = 'default';
    let text = '';
    let shown = false;
    let last = null;

    const setMode = ([next, nextText = '']) => {
      if (next === mode && nextText === text) return;
      mode = next;
      text = nextText;
      if (next === 'label') textRef.current.textContent = nextText;
      gsap.to(box, { ...(BOX[next] || BOX.off), ...T });
      gsap.to(label, next === 'label' ? { autoAlpha: 1, scale: 1, ...T } : { autoAlpha: 0, scale: 0.6, ...T });
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      last = [e.clientX, e.clientY];
      if (!shown) {
        shown = true;
        gsap.set(root, { x: e.clientX, y: e.clientY });
        gsap.to(root, { autoAlpha: 1, duration: 0.2, overwrite: 'auto' });
      }
      xTo(e.clientX);
      yTo(e.clientY);
      setMode(resolve(e.target));
    };
    // Scrolling moves content under a still pointer: re-check what is under it.
    const onScroll = () => {
      if (last) setMode(resolve(document.elementFromPoint(last[0], last[1])));
    };
    const onLeave = () => {
      shown = false;
      gsap.to(root, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
    };
    const onDown = () => gsap.to(press, { scale: 0.8, duration: 0.15, ease: 'power3.out', overwrite: 'auto' });
    const onUp = () => gsap.to(press, { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    html.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      html.removeEventListener('mouseleave', onLeave);
      html.classList.remove('has-custom-cursor');
      gsap.killTweensOf([root, press, box, label]);
    };
  }, []);

  return createPortal(
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[2147483647]"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <div ref={pressRef}>
        <div ref={boxRef} className="absolute left-0 top-0 box-border border-solid border-black" />
        <div
          ref={labelRef}
          className="absolute left-0 top-0 whitespace-nowrap border-2 border-white bg-black px-[10px] py-[6px] text-[11px] font-bold uppercase leading-none tracking-[0.08em] text-white shadow-[3px_3px_0_#FF3300]"
        >
          <span ref={textRef} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default CustomCursor;
