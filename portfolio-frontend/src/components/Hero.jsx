import RollText from './RollText';
import { useRef, useState } from 'react';
import {
  IoDownloadOutline,
  IoCheckmarkCircleOutline,
  IoAlertCircleOutline,
  IoArrowDownOutline,
} from 'react-icons/io5';
import cvFile from '../assets/cv/Jastin Lim-resume.pdf';
import HeroReveal from './HeroReveal';
import HeroBackdrop from './HeroBackdrop';
import { gsap, useGSAP, scrollToTarget, REDUCED_MOTION_QUERY, ANTICIPATE_PIN } from '../lib/motion';

const NAV_HEIGHT = 64;

// Where the hero ends up after the pinned shrink: final scale and clip-path inset (fractions of the hero size).
const CARD_END = {
  desktop: { scale: 0.74, insetX: 0.12, insetY: 0.1 },
  mobile: { scale: 0.86, insetX: 0.03, insetY: 0.08 },
};

// Marker stroke starts once the card is a third of the way formed and ends with it.
const MARKER_FROM = 0.35;

// A loose, hand-drawn loop around the final card in pixel space: jittered ellipse points that spiral out a
// little so the start and end overshoot each other, smoothed with Catmull-Rom curves.
function markerLoop(w, h, end) {
  const cardHalfW = (w * end.scale * (1 - 2 * end.insetX)) / 2;
  const cardHalfH = (h * end.scale * (1 - 2 * end.insetY)) / 2;
  // An ellipse through the card's corners is ~1.41x its half size; a bit less reads as a loose loop.
  const rx = Math.min(cardHalfW * 1.36, w * 0.48);
  const ry = Math.min(cardHalfH * 1.36, h * 0.46);
  const cx = w / 2;
  const cy = h / 2;
  const n = 18;
  const pts = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const a = -2.2 + t * (Math.PI * 2 + 0.6);
    const noise = Math.sin(i * 12.9898) * 43758.5453;
    const k = 1 + (noise - Math.floor(noise) - 0.5) * 0.05 + t * 0.035;
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const [p1, p2] = [pts[i], pts[i + 1]];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}


const giantWord =
  'm-0 block font-black uppercase leading-[0.86] tracking-[-0.05em] select-none ' +
  'text-[clamp(88px,17vw,250px)]';

const btnBase =
  'nb-press inline-flex items-center justify-center gap-2 border-[3px] border-black px-6 py-3 ' +
  'text-[13px] font-bold uppercase tracking-[0.06em] text-black cursor-pointer ' +
  'transition-[transform,box-shadow] duration-150 motion-reduce:transition-none ' +
  'hover:translate-x-[3px] hover:translate-y-[3px] ' +
  'focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#FF3300] ' +
  'disabled:cursor-wait disabled:opacity-70';

function Hero() {
  const [downloadStatus, setDownloadStatus] = useState('idle');

  const handleDownloadCV = async () => {
    try {
      setDownloadStatus('downloading');
      const response = await fetch(cvFile);
      if (!response.ok) throw new Error('CV file not found');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Jastin_Lim_CV.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setDownloadStatus('success');
      setTimeout(() => setDownloadStatus('idle'), 3000);
    } catch (error) {
      console.error('Error downloading CV:', error);
      setDownloadStatus('error');
      setTimeout(() => setDownloadStatus('idle'), 3000);
    }
  };

  const scrollToProjects = () => scrollToTarget('#projects', { offset: -NAV_HEIGHT });

  const pinRef = useRef(null);
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const markerRef = useRef(null);
  const markerSvgRef = useRef(null);

  // Lando-style exit: pin the hero, then scrub it down (scale + clip-path) into a bordered card.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        // matchMedia only runs the handler when at least one query matches, so desktop + mobile cover every width.
        { desktop: '(min-width: 768px)', mobile: '(max-width: 767.98px)', reduced: REDUCED_MOTION_QUERY },
        ({ conditions }) => {
          if (conditions.reduced) return undefined;

          const section = sectionRef.current;
          const frame = frameRef.current;
          const marker = markerRef.current;
          const end = conditions.desktop ? CARD_END.desktop : CARD_END.mobile;
          const state = { p: 0 };
          // A signature path from the assets comes with its own d; otherwise build the loop for this size.
          const ownPath = marker.hasAttribute('d') && !marker.dataset.generated;

          const buildMarker = () => {
            if (ownPath) return;
            const w = pinRef.current.offsetWidth;
            const h = pinRef.current.offsetHeight;
            markerSvgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
            marker.setAttribute('d', markerLoop(w, h, end));
            marker.dataset.generated = 'true';
          };
          buildMarker();

          const apply = () => {
            const { p } = state;
            const scale = 1 - (1 - end.scale) * p;
            const ix = end.insetX * p;
            const iy = end.insetY * p;
            section.style.transform = `scale(${scale})`;
            section.style.clipPath = `inset(${iy * 100}% ${ix * 100}% ${iy * 100}% ${ix * 100}%)`;
            // The frame sits outside the clipped/scaled section so its border and shadow stay crisp at 3px.
            const fx = ((1 - scale * (1 - 2 * ix)) / 2) * 100;
            const fy = ((1 - scale * (1 - 2 * iy)) / 2) * 100;
            frame.style.inset = `${fy}% ${fx}%`;
            frame.style.opacity = String(Math.min(1, p * 4));
            const draw = Math.min(1, Math.max(0, (p - MARKER_FROM) / (1 - MARKER_FROM)));
            gsap.set(marker, { drawSVG: `0% ${draw * 100}%`, visibility: draw > 0 ? 'visible' : 'hidden' });
          };

          apply();
          gsap.to(state, {
            p: 1,
            ease: 'power2.inOut',
            onUpdate: apply,
            scrollTrigger: {
              trigger: pinRef.current,
              start: 'bottom bottom',
              end: '+=100%',
              pin: true,
              scrub: true,
              anticipatePin: ANTICIPATE_PIN,
              invalidateOnRefresh: true,
              onRefresh: () => {
                buildMarker();
                apply();
              },
            },
          });

          return () => {
            section.style.transform = '';
            section.style.clipPath = '';
            frame.style.opacity = '0';
            gsap.set(marker, { clearProps: 'all' });
            marker.style.visibility = 'hidden';
          };
        },
      );
    },
    { scope: pinRef },
  );

  return (
    <div ref={pinRef} className="dot-grid relative overflow-hidden">
      <HeroBackdrop markerRef={markerRef} markerSvgRef={markerSvgRef} />
      <section
        ref={sectionRef}
        aria-labelledby="hero-title"
        className="hero relative z-10 flex min-h-[100svh] will-change-transform flex-col overflow-hidden bg-black px-5 pb-10 pt-[84px] text-white md:px-10 lg:block lg:h-[100svh] lg:min-h-[680px] lg:p-0"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        <h1 id="hero-title" className="sr-only">
          Jastin Lim
        </h1>
  
        {/* JASTIN: top left */}
        <p aria-hidden="true" className={`${giantWord} relative z-0 text-white lg:absolute lg:left-10 lg:top-[92px]`}>
          Jastin
        </p>
  
        {/* Status + intro: under the name on small screens, top right on desktop */}
        <div className="relative z-20 mt-4 flex flex-col items-start gap-3 lg:absolute lg:right-10 lg:top-[104px] lg:mt-0 lg:max-w-[240px] lg:items-end lg:text-right">
          <span className="inline-flex items-center gap-2 border-[3px] border-black bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-black shadow-[4px_4px_0_#FF3300]">
            <span className="nb-circle inline-block h-2 w-2 bg-[#22c55e]" aria-hidden="true" />
            Open to work
          </span>
          <p className="m-0 max-w-[300px] text-[14px] leading-relaxed text-[#888]">
            Computer Science Student based in Tangerang, Indonesia.
          </p>
        </div>
  
        {/* Photo: centered, in front of the name */}
        <div className="relative z-10 flex flex-1 items-end justify-center pt-2 lg:absolute lg:bottom-0 lg:left-1/2 lg:block lg:-translate-x-1/2 lg:pt-0">
          <HeroReveal style={{ height: 'min(42svh, 110vw)' }} className="lg:h-[min(86svh,920px)]!" />
        </div>
  
        {/* LIM.: bottom right, behind the photo */}
        <p
          aria-hidden="true"
          className={`${giantWord} relative z-0 -mt-[0.5em] text-right text-[#FF3300] lg:absolute lg:bottom-8 lg:right-10 lg:mt-0`}
        >
          Lim.
        </p>
  
        {/* Actions: under everything on small screens, bottom left on desktop */}
        <div className="relative z-20 mt-6 flex flex-wrap gap-4 lg:absolute lg:bottom-10 lg:left-10 lg:mt-0">
          <button
            type="button"
            onClick={scrollToProjects}
            className={`${btnBase} bg-[#FF3300] shadow-[5px_5px_0_#fff] hover:shadow-[2px_2px_0_#fff]`}
          >
            <RollText text="View projects" /> <IoArrowDownOutline size={16} aria-hidden="true" />
          </button>
  
          <button
            type="button"
            onClick={handleDownloadCV}
            disabled={downloadStatus === 'downloading'}
            aria-live="polite"
            className={`${btnBase} bg-white shadow-[6px_6px_0_#FF3300] hover:shadow-[2px_2px_0_#FF3300]`}
          >
            {downloadStatus === 'downloading' && (
              <>
                <span
                  aria-hidden="true"
                  className="nb-circle inline-block h-[14px] w-[14px] animate-spin border-2 border-black border-t-[#FF3300] motion-reduce:animate-none"
                />
                Downloading...
              </>
            )}
            {downloadStatus === 'success' && (<><IoCheckmarkCircleOutline size={16} aria-hidden="true" />Downloaded!</>)}
            {downloadStatus === 'error' && (<><IoAlertCircleOutline size={16} aria-hidden="true" />File not found</>)}
            {downloadStatus === 'idle' && (<><IoDownloadOutline size={16} aria-hidden="true" /><RollText text="Download CV" /></>)}
          </button>
        </div>
      </section>
      <div
        ref={frameRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-30 border-[3px] border-black opacity-0 shadow-[6px_6px_0_#FF3300]"
        style={{ inset: 0 }}
      />
    </div>
  );
}

export default Hero;
