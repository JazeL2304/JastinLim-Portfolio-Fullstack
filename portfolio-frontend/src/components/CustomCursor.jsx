import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../lib/motion';

// Contextual neubrutalism cursor (mounted by App only for a fine pointer).
// - default: 10px square with a hard shadow, trailing the pointer (quickTo, 0.25s)
// - [data-cursor="LABEL"]: a black label with the text, scaled and faded in
// - other links and buttons: a 28px transparent square with a border
// - text fields and [data-cursor-hide] (the hero photo): hidden, the native text cursor shows in fields
// - mouse down: scale 0.8 until mouse up
// Colours follow what is under the pointer (see THEMES), so the cursor stays visible on orange, black
// and white. It never takes pointer events. The native cursor is hidden through html.has-custom-cursor.
const TEXT_FIELDS = 'input, textarea, [contenteditable="true"]';
const LINKS = 'a, button, [role="button"], label, summary, select';
const SIZE = { duration: 0.25, ease: 'power3.out', overwrite: 'auto' };
const COLOR = { duration: 0.15, ease: 'power1.out', overwrite: 'auto' };
const DETECT_EVERY = 0.05; // seconds between background checks while the pointer or page moves

// Per background: square fill + shadow, link square border + shadow, label shadow.
// The label itself is always black with white text and a white border.
const THEMES = {
  light: { fill: '#FF3300', shadow: '#000000', border: '#000000', linkShadow: '#FF3300', labelShadow: '#FF3300' },
  dark: { fill: '#FF3300', shadow: '#FFFFFF', border: '#FF3300', linkShadow: '#FFFFFF', labelShadow: '#FF3300' },
  accent: { fill: '#000000', shadow: '#FFFFFF', border: '#000000', linkShadow: '#FFFFFF', labelShadow: '#FFFFFF' },
};

const SIZES = {
  default: { width: 10, height: 10, borderWidth: 0, autoAlpha: 1, scale: 1 },
  link: { width: 28, height: 28, borderWidth: 2, autoAlpha: 1, scale: 1 },
  off: { autoAlpha: 0, scale: 0.4 },
};

const shadow = (c) => `3px 3px 0px ${c}`;
const transparentOf = (hex) => `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, 0)`;

function resolve(el) {
  if (!el || !el.closest) return ['default'];
  if (el.closest(TEXT_FIELDS) || el.closest('[data-cursor-hide]')) return ['hidden'];
  const tagged = el.closest('[data-cursor]');
  if (tagged) return ['label', tagged.dataset.cursor];
  if (el.closest(LINKS)) return ['link'];
  return ['default'];
}

// Theme of the nearest ancestor that sets data-cursor-theme or has a mostly opaque background colour.
function themeAt(el) {
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const forced = node.dataset?.cursorTheme;
    if (forced && THEMES[forced]) return forced;
    const m = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
    if (m && (m.length < 4 || parseFloat(m[3]) >= 0.5)) {
      const [r, g, b] = m.map(Number);
      // #FF3300 and the darker oranges used for accents
      if (r > 170 && g < 110 && b < 80 && r - g > 110) return 'accent';
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return lum < 0.45 ? 'dark' : 'light';
    }
  }
  return 'light';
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

    let mode = 'default';
    let text = '';
    let theme = 'light';
    let shown = false;
    let last = null;
    let dirty = false;
    let lastCheck = 0;

    // Colours for the current mode and theme (0.15s), separate from the size tween (0.25s).
    const paint = () => {
      const t = THEMES[theme];
      gsap.to(box, {
        backgroundColor: mode === 'link' ? transparentOf(t.fill) : t.fill,
        borderColor: t.border,
        boxShadow: shadow(mode === 'link' ? t.linkShadow : t.shadow),
        ...COLOR,
      });
      gsap.to(label, { boxShadow: shadow(t.labelShadow), ...COLOR });
    };

    gsap.set([box, label], { xPercent: -50, yPercent: -50 });
    gsap.set(box, { ...SIZES.default, backgroundColor: THEMES.light.fill, borderColor: THEMES.light.border, boxShadow: shadow(THEMES.light.shadow) });
    gsap.set(label, { autoAlpha: 0, scale: 0.6, boxShadow: shadow(THEMES.light.labelShadow) });
    gsap.set(root, { autoAlpha: 0 });

    const xTo = gsap.quickTo(root, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(root, 'y', { duration: 0.25, ease: 'power3.out' });

    const setMode = ([next, nextText = '']) => {
      if (next === mode && nextText === text) return;
      mode = next;
      text = nextText;
      if (next === 'label') textRef.current.textContent = nextText;
      gsap.to(box, { ...(SIZES[next] || SIZES.off), ...SIZE });
      gsap.to(label, next === 'label' ? { autoAlpha: 1, scale: 1, ...SIZE } : { autoAlpha: 0, scale: 0.6, ...SIZE });
      paint();
    };

    // Throttled background check (the cursor never takes pointer events; skip it anyway).
    const detect = (time) => {
      if (!dirty || !last || time - lastCheck < DETECT_EVERY) return;
      dirty = false;
      lastCheck = time;
      const under = document.elementsFromPoint(last[0], last[1]).find((el) => !root.contains(el));
      const next = themeAt(under);
      if (next !== theme) {
        theme = next;
        paint();
      }
    };
    gsap.ticker.add(detect);

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      last = [e.clientX, e.clientY];
      dirty = true;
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
      if (!last) return;
      dirty = true;
      setMode(resolve(document.elementFromPoint(last[0], last[1])));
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
      gsap.ticker.remove(detect);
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
        <div ref={boxRef} className="absolute left-0 top-0 box-border border-solid" />
        <div
          ref={labelRef}
          className="absolute left-0 top-0 whitespace-nowrap border-2 border-white bg-black px-[10px] py-[6px] text-[11px] font-bold uppercase leading-none tracking-[0.08em] text-white"
        >
          <span ref={textRef} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default CustomCursor;
