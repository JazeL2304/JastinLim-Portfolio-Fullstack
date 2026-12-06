import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, getLenis, prefersReducedMotion } from '../lib/motion';

// Counted, so a modal opening while another is still playing its exit keeps the page locked.
let locks = 0;
let saved = null;

function lockPageScroll() {
  locks += 1;
  if (locks > 1) return;
  const html = document.documentElement;
  html.classList.add('modal-open');
  const { body } = document;
  const gutter = window.innerWidth - html.clientWidth;
  saved = { html: html.style.overflow, body: body.style.overflow, pad: body.style.paddingRight };
  getLenis()?.stop();
  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  if (gutter > 0) body.style.paddingRight = `${gutter}px`;
}

function unlockPageScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0 || !saved) return;
  const html = document.documentElement;
  const { body } = document;
  html.classList.remove('modal-open');
  html.style.overflow = saved.html;
  body.style.overflow = saved.body;
  body.style.paddingRight = saved.pad;
  saved = null;
  getLenis()?.start();
}

// Overlay for every modal. `data` non-null = open; render(data) draws the panel.
// The last data stays rendered while the exit plays, then the modal unmounts.
// In: backdrop fades, panel goes from scale 0.92 / opacity 0 to normal. Out: the reverse.
// Reduced motion: a 0.15s fade only.
function ModalShell({ data, onClose, render, zIndex = 9999, backdrop = 'rgba(0,0,0,0.75)', label }) {
  const [shown, setShown] = useState(data);
  if (data != null && data !== shown) setShown(data);
  const open = data != null;

  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const mounted = shown != null;

  // While mounted: page scroll is frozen (Lenis stopped, html/body locked).
  useEffect(() => {
    if (!mounted) return undefined;
    lockPageScroll();
    return unlockPageScroll;
  }, [mounted]);

  // Esc closes, like the X button and the backdrop.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useLayoutEffect(() => {
    if (shown == null) return undefined;
    const bd = backdropRef.current;
    const panel = panelRef.current;
    const reduced = prefersReducedMotion();
    const tl = gsap.timeline();

    if (open) {
      if (reduced) {
        tl.fromTo([bd, panel], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 });
      } else {
        tl.fromTo(bd, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' })
          .fromTo(panel, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out' }, 0);
      }
    } else {
      tl.eventCallback('onComplete', () => setShown(null));
      if (reduced) {
        tl.to([bd, panel], { autoAlpha: 0, duration: 0.15 });
      } else {
        tl.to(panel, { autoAlpha: 0, scale: 0.92, duration: 0.25, ease: 'power2.in' })
          .to(bd, { autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0.05);
      }
    }
    return () => tl.kill();
  }, [open, shown]);

  if (shown == null) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-lenis-prevent
      aria-label={label}
      className="fixed inset-0 flex items-center justify-center p-5"
      style={{ zIndex }}
    >
      <div ref={backdropRef} onClick={onClose} className="absolute inset-0" style={{ background: backdrop }} />
      <div ref={panelRef} className="pointer-events-none relative flex max-h-full w-full justify-center [&>*]:pointer-events-auto">
        {render(shown)}
      </div>
    </div>
  );
}

export default ModalShell;
