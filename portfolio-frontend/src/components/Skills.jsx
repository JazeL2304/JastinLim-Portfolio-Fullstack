import RollText from './RollText';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK_QUERY } from '../lib/motion';
import {
  IoCodeSlashOutline,
  IoServerOutline,
  IoBrushOutline,
  IoLayersOutline,
} from 'react-icons/io5';

const SKILL_COLUMNS = [
  {
    id: 'frontend',
    label: 'FRONTEND',
    Icon: IoCodeSlashOutline,
    skills: [
      { name: 'React',      pct: 80 },
      { name: 'Tailwind',   pct: 80 },
      { name: 'JavaScript', pct: 75 },
    ],
  },
  {
    id: 'backend',
    label: 'BACKEND',
    Icon: IoServerOutline,
    skills: [
      { name: 'PHP',     pct: 70 },
      { name: 'Laravel', pct: 70 },
      { name: 'MySQL',   pct: 70 },
    ],
  },
  {
    id: 'design',
    label: 'DESIGN',
    Icon: IoBrushOutline,
    skills: [
      { name: 'Figma',    pct: 75 },
      { name: 'Brutal UI', pct: 85 },
    ],
  },
  {
    id: 'others',
    label: 'OTHERS',
    Icon: IoLayersOutline,
    skills: [
      { name: 'Git',    pct: 80 },
      { name: 'Kotlin', pct: 50 },
      { name: 'Unity',  pct: 50 },
      { name: 'C#',     pct: 50 },
    ],
  },
];

function SkillRow({ name, pct }) {
  return (
    <li data-roll-host className="mb-4 last:mb-0">
      <div className="mb-1.5 flex justify-between text-[13px]">
        <span className="font-bold text-white"><RollText text={name} /></span>
        <span className="tabular-nums text-[#888]">{pct}%</span>
      </div>
      <div className="h-2.5 w-full border-2 border-[#333] bg-[#1a1a1a]">
        <div data-bar className="h-full origin-left bg-[#FF3300]" style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}

function Skills() {
  const rootRef = useRef(null);

  // Bars grow from 0 when the grid enters the viewport; untouched (already full) for reduced motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK_QUERY, () => {
        gsap.from('[data-bar]', {
          scaleX: 0,
          duration: 1.1,
          ease: 'power3.out',
          stagger: 0.06,
          scrollTrigger: { trigger: '[data-skill-grid]', start: 'top 80%', once: true },
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="skills-title"
      className="bg-[#0a0a0a] px-5 py-24 md:px-10 md:py-32"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-white">/ Tech stack</p>
            <h2
              id="skills-title"
              className="m-0 text-[clamp(44px,8vw,112px)] font-black leading-[0.9] tracking-[-0.05em] text-white"
            >
              Tools I build <span className="text-[#FF3300]">with.</span>
            </h2>
          </div>
          <p className="m-0 max-w-[280px] text-[14px] leading-relaxed text-[#888]">
            Constantly refining my toolset across frontend, backend, design, and beyond.
          </p>
        </div>

        <div data-skill-grid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SKILL_COLUMNS.map(({ id, label, skills, ...col }) => {
            const Icon = col.Icon;
            return (
            <div key={id} data-roll-host className="border-[3px] border-white bg-[#111] p-6 shadow-[6px_6px_0_#FF3300]">
              <Icon className="mb-3 h-7 w-7 text-[#FF3300]" aria-hidden="true" />
              <h3 className="m-0 mb-6 text-[13px] font-bold uppercase tracking-[0.12em] text-white"><RollText text={label} /></h3>
              <ul className="m-0 list-none p-0">
                {skills.map((skill) => (
                  <SkillRow key={skill.name} {...skill} />
                ))}
              </ul>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Skills;
