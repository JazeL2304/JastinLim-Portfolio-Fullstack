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
  { name: 'JavaScript', icon: javascriptIcon },
  { name: 'PHP', icon: phpIcon },
  { name: 'Laravel', icon: laravelIcon },
  { name: 'MySQL', icon: mysqlIcon },
  { name: 'Python', icon: pythonIcon },
  { name: 'Kotlin', icon: kotlinIcon },
  { name: 'Android Studio', icon: androidStudioIcon },
  { name: 'C#', icon: csharpIcon },
  { name: 'Unity', icon: unityIcon },
  { name: 'Figma', icon: figmaIcon },
];

const BASE_SPEED = 70; // px per second while the page is still
const MAX_BOOST = 10; // extra multiples of BASE_SPEED at full scroll speed

function Chip({ name, icon }) {
  return (
    <li className="flex shrink-0 items-center gap-3 border-[3px] border-black bg-white px-4 py-2 shadow-[4px_4px_0_#000]">
      <img src={icon} alt="" className="h-7 w-7 object-contain" draggable="false" loading="lazy" />
      <span className="whitespace-nowrap text-[14px] font-bold uppercase tracking-[0.06em] text-black">{name}</span>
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
        let direction = 1; // 1 = moves left; flips when scrolling up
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
            if (Math.abs(v) > 5) direction = v < 0 ? -1 : 1;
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
          x -= BASE_SPEED * (1 + boost) * direction * dt;
          x = gsap.utils.wrap(-groupWidth, 0, x);
          track.style.transform = `translate3d(${x}px, 0, 0)`;
        };

        gsap.ticker.add(tick);
        window.addEventListener('resize', measure);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener('resize', measure);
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
      className="marquee relative overflow-hidden border-y-[3px] border-black bg-[#FF3300] py-5"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {/* Moving version: two identical groups so the loop is seamless. */}
      <div ref={trackRef} className="flex w-max will-change-transform motion-reduce:hidden">
        <ul ref={groupRef} className="m-0 flex list-none gap-5 p-0 pr-5">
          {TECH.map((t) => (
            <Chip key={t.name} {...t} />
          ))}
        </ul>
        <ul aria-hidden="true" className="m-0 flex list-none gap-5 p-0 pr-5">
          {TECH.map((t) => (
            <Chip key={t.name} {...t} />
          ))}
        </ul>
      </div>

      {/* Reduced motion: a still, wrapped row showing every chip. */}
      <ul className="m-0 hidden list-none flex-wrap justify-center gap-4 px-5 motion-reduce:flex">
        {TECH.map((t) => (
          <Chip key={t.name} {...t} />
        ))}
      </ul>
    </section>
  );
}

export default MarqueeTicker;
