import { useEffect, useRef } from 'react';
import { gsap, useReducedMotion } from '../lib/motion';
import photoSrc from '../assets/photo/FOTO_JASTIN_2.webp';
import halftoneSrc from '../assets/photo/FOTO_JASTIN_2_halftone.webp';

const CLOSE_SECONDS = 1.2; // how long a trail hole takes to close again
const STAMP_SPACING = 0.025; // distance between trail stamps, relative to width
const HEAD_RADIUS = 0.13; // blob radius under the pointer, relative to width
const MAX_STAMPS = 90;

// A blob is a cluster of offset circles of uneven size, so the hole never looks like a clean circle.
function makeBlob() {
  const count = 4 + Math.floor(Math.random() * 3);
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const dist = i === 0 ? 0 : 0.3 + Math.random() * 0.45;
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      r: i === 0 ? 1 : 0.45 + Math.random() * 0.4,
    };
  });
}

function drawBlob(ctx, x, y, radius, blob) {
  ctx.beginPath();
  for (const c of blob) {
    const cx = x + c.dx * radius;
    const cy = y + c.dy * radius;
    ctx.moveTo(cx + c.r * radius, cy);
    ctx.arc(cx, cy, c.r * radius, 0, Math.PI * 2);
  }
  ctx.fill();
}

function HeroReveal({ className = '', style }) {
  const reduced = useReducedMotion();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const photoRef = useRef(null);

  useEffect(() => {
    if (reduced) return undefined;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const halftone = new Image();
    halftone.decoding = 'async';
    halftone.src = halftoneSrc;

    const size = { w: 0, h: 0, dpr: 1 };
    const pointer = { x: 0, y: 0 }; // smoothed by quickTo
    const lastStamp = { x: 0, y: 0 };
    const headBlob = makeBlob();
    let stamps = [];
    let active = false;
    let loaded = false;
    let dirty = true;

    const xTo = gsap.quickTo(pointer, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(pointer, 'y', { duration: 0.35, ease: 'power3.out' });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      // offsetWidth/Height ignore CSS transforms, so the canvas keeps its real resolution when the hero is scaled.
      size.w = wrap.offsetWidth || rect.width;
      size.h = wrap.offsetHeight || rect.height;
      size.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size.w * size.dpr);
      canvas.height = Math.round(size.h * size.dpr);
      dirty = true;
    };

    const toLocal = (e) => {
      const rect = wrap.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * size.w,
        y: ((e.clientY - rect.top) / rect.height) * size.h,
      };
    };

    const render = (time, deltaMs) => {
      if (!loaded || !size.w) return;
      const dt = Math.min(deltaMs, 64) / 1000;

      if (stamps.length) {
        stamps = stamps.filter((s) => (s.life -= dt / CLOSE_SECONDS) > 0);
        dirty = true;
      }

      if (active) {
        const spacing = STAMP_SPACING * size.w;
        const dx = pointer.x - lastStamp.x;
        const dy = pointer.y - lastStamp.y;
        if (dx * dx + dy * dy > spacing * spacing) {
          stamps.push({ x: pointer.x, y: pointer.y, life: 1, blob: makeBlob(), scale: 0.75 + Math.random() * 0.4 });
          if (stamps.length > MAX_STAMPS) stamps.shift();
          lastStamp.x = pointer.x;
          lastStamp.y = pointer.y;
        }
        dirty = true;
      }

      if (!dirty) return;
      dirty = false;

      ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, size.w, size.h);
      ctx.drawImage(halftone, 0, 0, size.w, size.h);

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      const base = HEAD_RADIUS * size.w;

      for (const s of stamps) {
        const k = s.life * s.life * (3 - 2 * s.life); // smoothstep: closes slowly, then finishes
        ctx.globalAlpha = Math.min(1, k * 1.5);
        drawBlob(ctx, s.x, s.y, base * s.scale * (0.3 + 0.7 * k), s.blob);
      }

      if (active) {
        ctx.globalAlpha = 1;
        const wobble = 1 + Math.sin(time * 3) * 0.05;
        drawBlob(ctx, pointer.x, pointer.y, base * wobble, headBlob);
      }
    };

    const onEnter = (e) => {
      const p = toLocal(e);
      xTo(p.x, p.x);
      yTo(p.y, p.y);
      lastStamp.x = p.x;
      lastStamp.y = p.y;
      active = true;
    };

    const onMove = (e) => {
      const p = toLocal(e);
      if (!active) onEnter(e);
      xTo(p.x);
      yTo(p.y);
    };

    const onLeave = () => {
      if (!active) return;
      active = false;
      // leave the head behind as a stamp so it closes gradually instead of snapping shut
      stamps.push({ x: pointer.x, y: pointer.y, life: 1, blob: headBlob, scale: 1 });
      dirty = true;
    };

    const onTouchEnd = (e) => {
      if (e.pointerType !== 'mouse') onLeave();
    };

    halftone.decode()
      .catch(() => undefined)
      .then(() => {
        loaded = true;
        dirty = true;
        render(0, 0);
        if (photoRef.current) photoRef.current.style.visibility = 'visible';
      });

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerdown', onEnter);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointerup', onTouchEnd);
    wrap.addEventListener('pointercancel', onLeave);
    gsap.ticker.add(render);

    return () => {
      gsap.ticker.remove(render);
      ro.disconnect();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerdown', onEnter);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerup', onTouchEnd);
      wrap.removeEventListener('pointercancel', onLeave);
      gsap.killTweensOf(pointer);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div data-cursor-hide className={className} style={{ aspectRatio: '3 / 4', ...style }}>
        <img src={halftoneSrc} alt="Jastin Lim" className="block h-full w-full object-contain" draggable="false" />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-cursor-hide
      className={`relative select-none ${className}`}
      style={{ aspectRatio: '3 / 4', touchAction: 'pan-y', ...style }}
    >
      <img
        ref={photoRef}
        src={photoSrc}
        alt="Jastin Lim"
        className="absolute inset-0 block h-full w-full object-contain"
        style={{ visibility: 'hidden' }}
        draggable="false"
        loading="eager"
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

export default HeroReveal;
