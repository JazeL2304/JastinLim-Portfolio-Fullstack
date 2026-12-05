import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/motion';

const ROWS = [
  { text: 'FRONTEND DEVELOPER • WEB DEVELOPER • ', dir: 1, outline: true },
  { text: 'BUILDING THINGS FOR THE WEB • ', dir: -1, outline: false },
];

const BASE_SPEED = 50; // px per second
const MAX_BOOST = 6; // extra multiples of BASE_SPEED at full scroll speed

const rowText =
  'm-0 shrink-0 whitespace-nowrap pr-[0.3em] font-black uppercase leading-[0.9] tracking-[-0.04em] text-[clamp(64px,11vw,180px)]';

// Optional hand-drawn path from src/assets/signature.svg (first <path d> and its viewBox); none = marker loop.
const SIGNATURE_RAW = Object.values(
  import.meta.glob('../assets/signature.svg', { eager: true, query: '?raw', import: 'default' }),
)[0];
const SIGNATURE = (() => {
  if (!SIGNATURE_RAW) return null;
  const d = SIGNATURE_RAW.match(/<path[^>]*\sd="([^"]+)"/)?.[1];
  const viewBox = SIGNATURE_RAW.match(/viewBox="([^"]+)"/)?.[1];
  return d && viewBox ? { d, viewBox } : null;
})();

// Two giant rows of text behind the hero card (row 1 outlined, moving left; row 2 solid, moving right),
// plus the marker stroke that Hero draws around the card. Reduced motion: the rows stay still.
function HeroBackdrop({ markerRef, markerSvgRef }) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const root = rootRef.current;
        const rows = [...root.querySelectorAll('[data-row]')].map((el, i) => ({
          el,
          dir: ROWS[i].dir,
          width: el.firstElementChild.offsetWidth,
          x: ROWS[i].dir === 1 ? 0 : -el.firstElementChild.offsetWidth,
        }));
        let boost = 0;
        let boostTarget = 0;
        let active = false;

        const measure = () => rows.forEach((r) => { r.width = r.el.firstElementChild.offsetWidth; });

        const st = ScrollTrigger.create({
          trigger: root.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => { active = self.isActive; },
          onUpdate: (self) => { boostTarget = Math.min(Math.abs(self.getVelocity()) / 250, MAX_BOOST); },
          onRefresh: measure,
        });
        active = st.isActive;

        const tick = (time, deltaMs) => {
          const dt = Math.min(deltaMs, 64) / 1000;
          boost += (boostTarget - boost) * Math.min(1, dt * 8);
          boostTarget *= Math.max(0, 1 - dt * 4);
          if (!active) return;
          rows.forEach((r) => {
            if (!r.width) return;
            r.x = gsap.utils.wrap(-r.width, 0, r.x - BASE_SPEED * (1 + boost) * r.dir * dt);
            r.el.style.transform = `translate3d(${r.x}px, 0, 0)`;
          });
        };
        gsap.ticker.add(tick);
        window.addEventListener('resize', measure);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener('resize', measure);
          rows.forEach((r) => { r.el.style.transform = ''; });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex select-none flex-col justify-between overflow-hidden pb-[1.5svh] pt-[72px]"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {ROWS.map((row) => (
          <div key={row.text} data-row className="flex w-max will-change-transform">
            {[0, 1].map((copy) => (
              <p
                key={copy}
                className={`${rowText} ${row.outline ? 'text-transparent [-webkit-text-stroke:2px_#FF3300]' : 'text-black'}`}
              >
                {row.text.repeat(3)}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* Marker stroke around the card (drawn by Hero as the card forms). */}
      <svg
        ref={markerSvgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 h-full w-full overflow-visible"
        viewBox={SIGNATURE?.viewBox}
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          ref={markerRef}
          d={SIGNATURE?.d}
          fill="none"
          stroke="#FF3300"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect={SIGNATURE ? 'non-scaling-stroke' : undefined}
          style={{ visibility: 'hidden' }}
        />
      </svg>
    </>
  );
}

export default HeroBackdrop;
