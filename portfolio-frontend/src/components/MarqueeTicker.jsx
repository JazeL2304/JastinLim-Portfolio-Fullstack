import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/motion';
import reactIcon from '../assets/photo/react.webp';
import tailwindIcon from '../assets/photo/tailwind.webp';
import javascriptIcon from '../assets/photo/javascript.webp';
import phpIcon from '../assets/photo/php.webp';
import laravelIcon from '../assets/photo/laravel.webp';
import mysqlIcon from '../assets/photo/mysql.webp';
import pythonIcon from '../assets/photo/python.webp';
import kotlinIcon from '../assets/photo/kotlin.webp';
import androidStudioIcon from '../assets/photo/androidstudio.webp';
import csharpIcon from '../assets/photo/csharp.webp';
import unityIcon from '../assets/photo/unity.webp';
import figmaIcon from '../assets/photo/figma.webp';

const TECH = [
  { name: 'React', icon: reactIcon },
  { name: 'Tailwind CSS', icon: tailwindIcon },
  { name: 'JavaScript', icon: javascriptIcon, opaque: true },
  { name: 'PHP', icon: phpIcon },
  { name: 'Laravel', icon: laravelIcon },
  { name: 'MySQL', icon: mysqlIcon },
  { name: 'Python', icon: pythonIcon },
  { name: 'Kotlin', icon: kotlinIcon },
  { name: 'Android Studio', icon: androidStudioIcon, opaque: true },
  { name: 'C#', icon: csharpIcon },
  { name: 'Unity', icon: unityIcon },
  { name: 'Figma', icon: figmaIcon },
];

const BASE_SPEED = 60; // px per second, always leftwards
const MAX_BOOST = 1.5; // extra multiples of BASE_SPEED while scrolling fast

// Logo only: flat black on the orange band, original colours (and a little bigger) on hover.
// Logos drawn on an opaque tile (JS, Android Studio) would turn into a black square with brightness(0);
// for those, light pixels blend away into the orange and dark pixels go black.
const FLAT = 'brightness-0 hover:brightness-100';
const FLAT_OPAQUE = '[filter:grayscale(1)_contrast(10)] mix-blend-multiply hover:[filter:none] hover:mix-blend-normal';

function Logo({ name, icon, hidden, opaque }) {
  return (
    <li className="flex shrink-0 items-center">
      <img
        src={icon}
        alt={hidden ? '' : name}
        title={name}
        draggable="false"
        className={`block h-10 w-auto object-contain transition-[filter,scale] duration-200 motion-safe:hover:scale-115 motion-reduce:transition-none ${opaque ? FLAT_OPAQUE : FLAT}`}
      />
    </li>
  );
}

function MarqueeTicker() {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const groupRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current;
        const group = groupRef.current;
        let groupWidth = group.offsetWidth;
        let x = 0;
        let boost = 0;
        let boostTarget = 0;
        let visible = true;

        const measure = () => {
          groupWidth = group.offsetWidth;
        };

        const st = ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            visible = self.isActive;
          },
          onUpdate: (self) => {
            const v = self.getVelocity();
            boostTarget = Math.min(Math.abs(v) / 200, MAX_BOOST);
          },
          onRefresh: measure,
        });
        visible = st.isActive;

        const tick = (time, deltaMs) => {
          const dt = Math.min(deltaMs, 64) / 1000;
          boost += (boostTarget - boost) * Math.min(1, dt * 8);
          boostTarget *= Math.max(0, 1 - dt * 4); // velocity fades once scrolling stops
          if (!visible || !groupWidth) return;
          x -= BASE_SPEED * (1 + boost) * dt;
          x = gsap.utils.wrap(-groupWidth, 0, x);
          track.style.transform = `translate3d(${x}px, 0, 0)`;
        };

        // Logo widths are only known once each image has loaded.
        const imgs = [...group.querySelectorAll('img')];
        imgs.forEach((img) => img.addEventListener('load', measure));

        gsap.ticker.add(tick);
        window.addEventListener('resize', measure);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener('resize', measure);
          imgs.forEach((img) => img.removeEventListener('load', measure));
          track.style.transform = '';
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-label="Tech stack"
      className="marquee relative overflow-hidden border-y-[3px] border-black bg-[#FF3300] py-6"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {/* Moving version: two identical groups (trailing padding = the gap) so the wrap point is seamless. */}
      <div ref={trackRef} className="flex w-max will-change-transform motion-reduce:hidden">
        <ul ref={groupRef} className="m-0 flex list-none gap-20 p-0 pr-20">
          {TECH.map((t) => (
            <Logo key={t.name} {...t} />
          ))}
        </ul>
        <ul aria-hidden="true" className="m-0 flex list-none gap-20 p-0 pr-20">
          {TECH.map((t) => (
            <Logo key={t.name} {...t} hidden />
          ))}
        </ul>
      </div>

      {/* Reduced motion: a still, wrapped row showing every logo. */}
      <ul className="m-0 hidden list-none flex-wrap justify-center gap-x-20 gap-y-8 px-5 motion-reduce:flex">
        {TECH.map((t) => (
          <Logo key={t.name} {...t} />
        ))}
      </ul>
    </section>
  );
}

export default MarqueeTicker;
