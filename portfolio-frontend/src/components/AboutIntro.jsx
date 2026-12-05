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

// Corner placement only applies with motion; reduced motion lays the same figures out as a 2x2 grid.
// depth = how far (px) each screenshot drifts over the pinned scroll
const CORNERS = [
  { caption: 'Kroma Studio', img: KromaStudioImg, pos: 'motion-safe:left-[3%] motion-safe:top-[96px] motion-safe:-rotate-3', depth: -90 },
  { caption: 'HeritageTree', img: HeritageTreeImg, pos: 'motion-safe:right-[3%] motion-safe:top-[120px] motion-safe:rotate-2', depth: 70 },
  { caption: 'HarbourMind', img: HarbourMindImg, pos: 'motion-safe:left-[5%] motion-safe:bottom-[5%] motion-safe:rotate-2', depth: 80 },
  { caption: 'FOLKS Institute', img: FolksInstituteImg, pos: 'motion-safe:right-[4%] motion-safe:bottom-[7%] motion-safe:-rotate-2', depth: -70 },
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
      className="dot-grid relative flex h-[100svh] min-h-[600px] items-center justify-center overflow-hidden motion-reduce:h-auto motion-reduce:flex-col motion-reduce:py-28"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {/* Below 1280px the text column narrows so it clears the 180px corner screenshots. */}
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

      {/* With motion: `contents`, so each figure is positioned in a corner of the section.
          Reduced motion: a 2x2 grid in the page flow under the sentences. */}
      <div className="motion-safe:contents motion-reduce:mx-auto motion-reduce:mt-20 motion-reduce:grid motion-reduce:w-full motion-reduce:max-w-[720px] motion-reduce:grid-cols-2 motion-reduce:gap-x-6 motion-reduce:gap-y-10 motion-reduce:px-5">
        {CORNERS.map((c) => (
          <figure
            key={c.caption}
            data-corner
            className={`m-0 motion-safe:absolute motion-safe:z-0 motion-safe:w-[180px] motion-safe:max-md:hidden motion-safe:xl:w-[240px] ${c.pos}`}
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
      </div>
    </section>
  );
}

export default AboutIntro;
