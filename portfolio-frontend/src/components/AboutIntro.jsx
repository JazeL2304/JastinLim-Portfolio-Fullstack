import { useId, useRef, useState } from 'react';
import { gsap, Draggable, useGSAP, REDUCED_MOTION_QUERY, MOTION_OK_QUERY, ANTICIPATE_PIN } from '../lib/motion';
import ContourBackground from './ContourBackground';

const SENTENCES = [
  'I bridge technical backends and impactful frontends.',
  'I build real products, from ERP systems to edutech platforms.',
  'Computer Science at UMN. Open to work, ready for the next build.',
];

// Progress points (0–1) where the visible sentence switches: the middle of each out/in transition.
const SWITCH_AT = [0.875 / 3, 1.875 / 3];

const hardShadow = { filter: 'drop-shadow(5px 5px 0 #000)' };

// 16-point burst for the "open to work" badge.
const BURST = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 37 : 48;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');

function Burst() {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" style={hardShadow} aria-hidden="true">
      <polygon points={BURST} fill="#FF3300" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      <text x="50" y="47" textAnchor="middle" fontSize="11" fontWeight="900" letterSpacing="0.5" fill="#000">OPEN TO</text>
      <text x="50" y="60" textAnchor="middle" fontSize="11" fontWeight="900" letterSpacing="0.5" fill="#000">WORK</text>
    </svg>
  );
}

function CodeTag() {
  return (
    <span className="flex h-full w-full items-center justify-center border-[3px] border-black bg-black text-[clamp(26px,3vw,40px)] font-black tracking-[-0.06em] text-[#FF3300] shadow-[5px_5px_0_#FF3300]">
      &lt;/&gt;
    </span>
  );
}

function Stamp() {
  return (
    <span className="flex h-full w-full items-center justify-center border-[3px] border-black bg-white p-1.5 shadow-[5px_5px_0_#000]">
      <span className="flex h-full w-full items-center justify-center border-2 border-dashed border-black text-center text-[11px] font-black uppercase leading-tight tracking-[0.12em] text-black md:text-[13px]">
        Tangerang,
        <br />
        ID
      </span>
    </span>
  );
}

function Tape() {
  return (
    <span className="flex h-full w-full items-center justify-center border-[3px] border-black bg-[#FFF3B0] text-[15px] font-black uppercase tracking-[0.08em] text-black shadow-[5px_5px_0_#000] md:text-[20px]">
      UMN &apos;23
    </span>
  );
}

function CircleText() {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 140 140" className="block h-full w-full" style={hardShadow} aria-hidden="true">
      <circle cx="70" cy="70" r="66" fill="#fff" stroke="#000" strokeWidth="3" />
      <path id={`ring-${id}`} d="M70,70 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" fill="none" />
      <g data-spin>
        <text fontSize="12.5" fontWeight="900" letterSpacing="1" fill="#000">
          <textPath href={`#ring-${id}`} textLength="300" lengthAdjust="spacing">
            FRONTEND • BACKEND • DESIGN •
          </textPath>
        </text>
      </g>
      <circle cx="70" cy="70" r="12" fill="#FF3300" stroke="#000" strokeWidth="3" />
    </svg>
  );
}

function Cursor() {
  return (
    <svg viewBox="0 0 30 36" className="block h-full w-full" style={hardShadow} aria-hidden="true">
      <path d="M4 2 L4 30 L11 23 L16 34 L21 32 L16 21 L26 21 Z" fill="#fff" stroke="#000" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

// Edge placement only applies with motion; reduced motion lines the stickers up under the sentences.
// rot / hot = resting / hover tilt, depth = cursor parallax strength (px), mobile = one of the 3 kept below 768px.
const STICKERS = [
  { key: 'burst', El: Burst, size: 'w-[150px] h-[150px] max-md:w-[96px] max-md:h-[96px]', pos: 'motion-safe:left-[4%] motion-safe:top-[15%] max-md:motion-safe:left-4 max-md:motion-safe:top-[84px]', rot: '-10deg', hot: '6deg', depth: 26, mobile: true, theme: 'accent' },
  { key: 'cursor', El: Cursor, size: 'w-[84px] h-[100px]', pos: 'motion-safe:left-[9%] motion-safe:top-[47%]', rot: '128deg', hot: '138deg', depth: 40 },
  { key: 'tape', El: Tape, size: 'w-[170px] h-[56px] max-md:w-[118px] max-md:h-[42px]', pos: 'motion-safe:left-[5%] motion-safe:bottom-[12%] max-md:motion-safe:left-[10%] max-md:motion-safe:bottom-[5%]', rot: '-4deg', hot: '3deg', depth: 18, mobile: true },
  { key: 'circle', El: CircleText, size: 'w-[140px] h-[140px] max-md:w-[92px] max-md:h-[92px]', pos: 'motion-safe:right-[5%] motion-safe:top-[13%] max-md:motion-safe:right-4 max-md:motion-safe:top-[84px]', rot: '8deg', hot: '-6deg', depth: 32, mobile: true },
  { key: 'code', El: CodeTag, size: 'w-[110px] h-[90px]', pos: 'motion-safe:right-[10%] motion-safe:top-[46%]', rot: '7deg', hot: '-5deg', depth: 22 },
  { key: 'stamp', El: Stamp, size: 'w-[150px] h-[92px]', pos: 'motion-safe:right-[4%] motion-safe:bottom-[12%]', rot: '-6deg', hot: '4deg', depth: 30 },
];

function AboutIntro() {
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);

  // Pinned sentences.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION_OK_QUERY, phone: '(max-width: 767.98px)' }, ({ conditions }) => {
        if (!conditions.motion) return;
        const q = gsap.utils.selector(rootRef);
        const lines = q('[data-line]');
        const fills = q('[data-fill]');

        gsap.set(lines.slice(1), { yPercent: 110, autoAlpha: 0 });
        gsap.set(fills, { scaleX: 0 });

        // 3 units of timeline = 3 screens of scroll (2 on phones); each sentence owns one unit.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: conditions.phone ? '+=200%' : '+=300%',
            pin: true,
            scrub: 0.6,
            anticipatePin: ANTICIPATE_PIN,
            onUpdate: (self) => {
              const p = self.progress;
              setIndex(p < SWITCH_AT[0] ? 0 : p < SWITCH_AT[1] ? 1 : 2);
            },
          },
        });

        fills.forEach((fill, i) => tl.to(fill, { scaleX: 1, duration: 1 }, i));
        // Contour lines turn about 4 degrees and drift up over the whole pin.
        tl.fromTo(q('[data-contour]'), { rotation: 0, yPercent: 0 }, { rotation: 4, yPercent: -6, duration: 3, transformOrigin: '50% 50%' }, 0);
        [0, 1].forEach((i) => {
          const at = i + 0.75;
          tl.to(lines[i], { yPercent: -110, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, at);
          tl.to(lines[i + 1], { yPercent: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, at + 0.05);
        });
      });
    },
    { scope: rootRef },
  );

  // Stickers: draggable everywhere (inertia only with motion); with motion they also drift with the
  // cursor (desktop, mouse) and the ring of text turns slowly.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: MOTION_OK_QUERY,
          reduced: REDUCED_MOTION_QUERY,
          parallax: `${MOTION_OK_QUERY} and (min-width: 768px) and (pointer: fine)`,
        },
        (ctx) => {
          const { motion, parallax } = ctx.conditions;
          const root = rootRef.current;
          const q = gsap.utils.selector(root);
          let dragging = false;

          const drags = Draggable.create(q('[data-sticker-drag]'), {
            type: 'x,y',
            bounds: root,
            inertia: motion,
            zIndexBoost: false,
            onPress() {
              dragging = true;
            },
            onRelease() {
              dragging = false;
            },
          });

          if (motion) {
            q('[data-spin]').forEach((g) => gsap.to(g, { rotation: 360, svgOrigin: '70 70', duration: 18, ease: 'none', repeat: -1 }));
            // The dashes run slowly along the contour lines (one dash period is 232).
            gsap.fromTo(q('[data-contour-lines]'), { strokeDashoffset: 0 }, { strokeDashoffset: -464, duration: 40, ease: 'none', repeat: -1 });
          }

          let onMove;
          if (parallax) {
            // Contour lines: at most 12px of cursor parallax (depth 24 over -0.5..0.5).
            const layers = [...q('[data-sticker]'), ...q('[data-contour-parallax]')];
            const movers = layers.map((el) => ({
              depth: el.hasAttribute('data-contour-parallax') ? -24 : Number(el.dataset.depth),
              x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }),
              y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }),
            }));
            onMove = (e) => {
              if (dragging || e.pointerType !== 'mouse') return;
              const r = root.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              movers.forEach((m) => {
                m.x(nx * m.depth);
                m.y(ny * m.depth);
              });
            };
            root.addEventListener('pointermove', onMove);
          }

          return () => {
            drags.forEach((d) => d.kill());
            if (onMove) root.removeEventListener('pointermove', onMove);
            gsap.set(q('[data-sticker], [data-sticker-drag], [data-contour-parallax]'), { clearProps: 'transform' });
            gsap.killTweensOf(q('[data-contour-lines]'));
          };
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="about-title"
      className="relative flex bg-white h-[100svh] min-h-[600px] items-center justify-center overflow-hidden motion-reduce:h-auto motion-reduce:flex-col motion-reduce:py-28"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <ContourBackground />

      {/* Below 1280px the text column narrows so it clears the stickers on both edges. */}
      <div className="relative z-10 mx-auto w-full max-w-[880px] px-5 text-center motion-safe:md:max-w-[min(560px,calc(100vw-440px))] motion-safe:xl:max-w-[880px]">
        <h2 id="about-title" className="m-0 mb-6 text-[11px] font-bold uppercase tracking-[0.15em] text-black">
          / About me
        </h2>

        <div className="grid overflow-hidden py-2 motion-reduce:gap-12">
          {SENTENCES.map((s) => (
            <p
              key={s}
              data-line
              className="m-0 text-[clamp(32px,4.8vw,72px)] font-black leading-[0.98] tracking-[-0.04em] text-black motion-safe:[grid-area:1/1]"
            >
              {s}
            </p>
          ))}
        </div>

        <div aria-hidden="true" className="mt-10 flex flex-col items-center gap-3 motion-reduce:hidden">
          <span className="text-[13px] font-bold tabular-nums tracking-[0.1em] text-black">
            {String(index + 1).padStart(2, '0')} / {String(SENTENCES.length).padStart(2, '0')}
          </span>
          <div className="flex gap-2">
            {SENTENCES.map((s) => (
              <span key={s} className="block h-3 w-14 overflow-hidden border-[3px] border-black bg-white md:w-20">
                <span data-fill className="block h-full w-full origin-left bg-[#FF3300]" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Decorative, draggable stickers. With motion: `contents`, so each one sits on an edge of the section.
          Reduced motion: a wrapped row in the page flow under the sentences. */}
      <div
        aria-hidden="true"
        className="motion-safe:contents motion-reduce:mt-20 motion-reduce:flex motion-reduce:w-full motion-reduce:max-w-[900px] motion-reduce:flex-wrap motion-reduce:items-center motion-reduce:justify-center motion-reduce:gap-x-12 motion-reduce:gap-y-10 motion-reduce:px-5"
      >
        {STICKERS.map(({ key, size, pos, rot, hot, depth, mobile, ...s }) => {
          const El = s.El;
          return (
          <div
            key={key}
            data-sticker
            data-depth={depth}
            className={`z-20 motion-safe:absolute ${pos} ${mobile ? '' : 'max-md:hidden'}`}
          >
            {/* theme: the cursor cannot read an SVG fill, so orange stickers say so themselves. */}
            <div data-sticker-drag data-cursor="DRAG" data-cursor-theme={s.theme} className="cursor-grab touch-none select-none active:cursor-grabbing">
              <div
                className={`${size} [rotate:var(--rot)] transition-[rotate,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:[rotate:var(--hot)] motion-reduce:transition-none`}
                style={{ '--rot': rot, '--hot': hot }}
              >
                <El />
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}

export default AboutIntro;
