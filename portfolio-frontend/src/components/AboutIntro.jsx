import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/motion';
import KromaStudioImg from '../assets/photo/project/KromaStudio.webp';
import HeritageTreeImg from '../assets/photo/project/HeritageTree.webp';
import HarbourMindImg from '../assets/photo/project/HarbourMindProject.webp';
import FolksInstituteImg from '../assets/photo/project/FOLKSInstituteWebsite.webp';

const SENTENCES = [
  'I bridge technical backends and impactful frontends.',
  'I build real products, from ERP systems to edutech platforms.',
  'Computer Science at UMN. Open to work, ready for the next build.',
];

// depth = how far (px) each screenshot drifts over the pinned scroll
const CORNERS = [
  { caption: 'Kroma Studio', img: KromaStudioImg, pos: 'left-[3%] top-[84px] md:top-[96px]', rotate: '-3deg', depth: -90 },
  { caption: 'HeritageTree', img: HeritageTreeImg, pos: 'right-[3%] top-[84px] md:top-[120px]', rotate: '2deg', depth: 70 },
  { caption: 'HarbourMind', img: HarbourMindImg, pos: 'left-[5%] bottom-[5%]', rotate: '2deg', depth: 80 },
  { caption: 'FOLKS Institute', img: FolksInstituteImg, pos: 'right-[4%] bottom-[7%]', rotate: '-2deg', depth: -70 },
];

// Progress points (0–1) where the visible sentence switches: the middle of each out/in transition.
const SWITCH_AT = [0.875 / 3, 1.875 / 3];

function AboutIntro() {
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(rootRef);
        const lines = q('[data-line]');
        const fills = q('[data-fill]');
        const corners = q('[data-corner]');

        gsap.set(lines.slice(1), { yPercent: 110, autoAlpha: 0 });
        gsap.set(fills, { scaleX: 0 });

        // 3 units of timeline = 3 screens of scroll; each sentence owns one unit.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: '+=300%',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              setIndex(p < SWITCH_AT[0] ? 0 : p < SWITCH_AT[1] ? 1 : 2);
            },
          },
        });

        fills.forEach((fill, i) => tl.to(fill, { scaleX: 1, duration: 1 }, i));
        [0, 1].forEach((i) => {
          const at = i + 0.75;
          tl.to(lines[i], { yPercent: -110, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, at);
          tl.to(lines[i + 1], { yPercent: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, at + 0.05);
        });
        corners.forEach((el, i) => tl.to(el, { y: CORNERS[i].depth, duration: 3 }, 0));
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="about-title"
      className="dot-grid relative flex h-[100svh] min-h-[600px] items-center justify-center overflow-hidden motion-reduce:h-auto motion-reduce:py-36"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {CORNERS.map((c) => (
        <figure
          key={c.caption}
          data-corner
          className={`absolute z-0 m-0 w-[118px] md:w-[190px] lg:w-[240px] ${c.pos}`}
          style={{ rotate: c.rotate }}
        >
          <figcaption className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-black md:text-[11px]">
            {c.caption}
          </figcaption>
          <img
            src={c.img}
            alt={`${c.caption} project screenshot`}
            loading="lazy"
            className="block aspect-[4/3] w-full border-[3px] border-black object-cover shadow-[5px_5px_0_#000]"
          />
        </figure>
      ))}

      <div className="relative z-10 mx-auto w-full max-w-[1040px] px-5 text-center">
        <h2 id="about-title" className="m-0 mb-6 text-[11px] font-bold uppercase tracking-[0.15em] text-black">
          / About me
        </h2>

        <div className="grid overflow-hidden py-2 motion-reduce:gap-10">
          {SENTENCES.map((s) => (
            <p
              key={s}
              data-line
              className="m-0 [grid-area:1/1] text-[clamp(32px,5.6vw,80px)] font-black leading-[0.98] tracking-[-0.04em] text-black motion-reduce:[grid-area:auto]"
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
    </section>
  );
}

export default AboutIntro;
