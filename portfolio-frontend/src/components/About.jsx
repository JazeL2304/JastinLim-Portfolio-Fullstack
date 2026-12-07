import RollText from './RollText';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import myPhoto from '../assets/photo/FOTO_JASTIN_1.webp';
import worklightLogo from '../assets/logo/worklight.png';
import iknowyouLogo from '../assets/logo/iknowyou.png';
import folksLogo from '../assets/logo/folks.png';
import umnLogo from '../assets/logo/umn.png';
import { IoLogoGithub, IoOpenOutline } from 'react-icons/io5';
import { GitHubCalendar } from 'react-github-calendar';
import { Tooltip as ReactTooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import { gsap, useGSAP, MOTION_OK_QUERY } from '../lib/motion';
import AboutIntro from './AboutIntro';
import ContributionSnake from './ContributionSnake';

const GITHUB_URL = 'https://github.com/JazeL2304';

const label = 'm-0 text-[11px] font-bold uppercase tracking-[0.15em] text-black';

const facts = [
  { label: 'Location', value: 'Tangerang, ID' },
  { label: 'Education', value: 'Universitas Multimedia Nusantara' },
  { label: 'Status', value: 'Open to work', status: true },
  { label: 'Experience', value: 'Web developer at I Know You, freelance at Worklight' },
];

const interests = ['WEB ENTHUSIAST', 'UI/UX DESIGN', 'AI TOOLS', 'PROBLEM SOLVING', 'CODING'];

// One sentence per interest, shown in the tag's tooltip. Edit freely.
const INTEREST_NOTES = {
  'WEB ENTHUSIAST': 'Following how the web platform and its tools keep changing.',
  'UI/UX DESIGN': 'Interfaces that are clear, consistent and easy to use.',
  'AI TOOLS': 'Exploring how AI tools can help with everyday development work.',
  'PROBLEM SOLVING': 'Breaking a problem down into small, workable steps.',
  CODING: 'Turning ideas into working code, one small step at a time.',
};

const timeline = [
  {
    title: 'Freelance Developer',
    org: 'PT. Jadilah Terang Indonesia (Worklight)',
    period: 'Nov 2026 – Present',
    desc: 'Building the operations and integration modules of an internal ERP system with Laravel, PHP and MariaDB.',
    logo: worklightLogo,
    active: true,
  },
  {
    title: 'Web Developer Intern',
    org: 'PT. Aku Fitra Padamu (I Know You)',
    period: 'Aug 2026 – Dec 2026',
    desc: 'Frontend for Rumah Keluarga IKY, a family edutech platform with quizzes, certificates and a rank system. Next.js, React and Tailwind CSS.',
    logo: iknowyouLogo,
  },
  {
    title: 'Fullstack Developer Intern',
    org: 'PT. Folks Global Group',
    period: 'Feb 2026 – Jul 2026',
    desc: 'Building and maintaining full-stack web applications. Collaborating with cross-functional teams to design, develop, and deploy scalable solutions for enterprise clients.',
    logo: folksLogo,
  },
  {
    title: 'Computer Science',
    org: 'Universitas Multimedia Nusantara (UMN)',
    period: '2023 – Present',
    desc: "Pursuing a Bachelor's degree in Computer Science with focus on software engineering, UI/UX design, and mobile development.",
    logo: umnLogo,
    education: true,
  },
];

const study = timeline.find((item) => item.education);
const latestJobs = timeline.filter((item) => !item.education).slice(0, 2);

const pressable =
  'nb-press transition-[transform,box-shadow] duration-150 motion-reduce:transition-none hover:translate-x-[3px] hover:translate-y-[3px]';

// Small bordered pop-up above a `group` element: scales and fades in on hover or keyboard focus.
// Touch screens (no hover): a tap focuses the element and opens it, a tap elsewhere closes it.
const popup =
  'pointer-events-none absolute bottom-[calc(100%+12px)] z-30 origin-bottom-left translate-x-[var(--shift,0px)] scale-90 border-[3px] border-black bg-white px-3 py-2 text-left text-[12px] font-bold normal-case leading-snug tracking-normal text-black opacity-0 shadow-[4px_4px_0_#FF3300] transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 [@media(hover:none)]:group-focus:scale-100 [@media(hover:none)]:group-focus:opacity-100 motion-reduce:transition-none';

// "586 contributions in the last year" once the calendar has loaded; no number before that.
const contributionsText = (total) =>
  total === null ? 'Contributions in the last year' : `${total} contributions in the last year`;

const jakartaTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Jakarta',
});

// Running local time in Tangerang, e.g. "22:45 WIB, Tangerang".
function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="whitespace-nowrap tabular-nums">
      {jakartaTime.format(now)} WIB, Tangerang
    </span>
  );
}

function FactPopup({ fact }) {
  if (fact.label === 'Location') return <LocalTime />;
  if (fact.label === 'Education') {
    return (
      <span className="flex items-center gap-2 whitespace-nowrap">
        <img src={study.logo} alt="" className="block h-7 w-7 object-contain" />
        {study.title}, {study.period}
      </span>
    );
  }
  if (fact.label === 'Status') return <span className="block w-[230px]">Freelance developer at Worklight, open to new roles</span>;
  return (
    <span className="flex w-[250px] flex-col gap-2">
      {latestJobs.map((job) => (
        <span key={job.org} className="flex items-center gap-2.5">
          <img src={job.logo} alt="" className="block h-7 w-14 shrink-0 object-contain" />
          <span>
            <span className="block">{job.title}</span>
            <span className="block text-[11px] font-medium text-[#555]">{job.org}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

// Keeps a tooltip inside the viewport: shift it left when it would run past the right edge.
function fitTooltip(e) {
  const tip = e.currentTarget.querySelector('[role="tooltip"]');
  if (!tip) return;
  tip.style.setProperty('--shift', '0px');
  const r = tip.getBoundingClientRect();
  const over = r.right - (document.documentElement.clientWidth - 12);
  if (over > 0) tip.style.setProperty('--shift', `${-Math.ceil(over)}px`);
}

function About() {
  const rootRef = useRef(null);
  const photoTiltRef = useRef(null);
  // Total contributions, summed from the calendar's own data (the same number the calendar shows).
  const [total, setTotal] = useState(null);
  const totalRef = useRef(null);
  const activityRef = useRef(null);
  const sumContributions = useCallback((data) => {
    const sum = data.reduce((acc, day) => acc + day.count, 0);
    if (totalRef.current !== sum) {
      totalRef.current = sum;
      // transformData runs while the calendar renders: store the total right after.
      queueMicrotask(() => setTotal(sum));
    }
    return data;
  }, []);

  // Scroll-in: photo slides in, facts appear one by one, interest tags pop, track record cards rise,
  // the activity box comes up. Each group plays once.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK_QUERY, () => {
        const q = gsap.utils.selector(rootRef);
        const done = { clearProps: 'transform,opacity,visibility' };
        const reveal = (targets, vars, trigger = targets[0]) => {
          if (!targets.length) return;
          gsap.from(targets, {
            ...vars,
            scrollTrigger: { trigger, start: 'top 85%', once: true },
            onComplete: () => gsap.set(targets, done),
          });
        };
        reveal(q('[data-reveal="photo"]'), { x: -90, rotation: -4, autoAlpha: 0, duration: 1, ease: 'expo.out' });
        reveal(q('[data-reveal="fact"]'), { y: 28, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1 });
        reveal(q('[data-reveal="tag"]'), { scale: 0, autoAlpha: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.07 });
        q('[data-reveal="record"]').forEach((card) =>
          reveal([card], { y: 60, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }),
        );
        reveal(q('[data-reveal="activity"]'), { y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out' });
      });
    },
    { scope: rootRef },
  );

  // Photo: light 3D tilt that follows the mouse.
  useEffect(() => {
    const el = photoTiltRef.current;
    if (!el) return undefined;
    const host = el.parentElement;
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rx(-ny * 12);
      ry(nx * 14);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <>
      <AboutIntro />

      <div ref={rootRef} className="bg-white px-5 py-24 md:px-10" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        <div className="mx-auto max-w-[1200px]">
          {/* Two columns: photo + GitHub card | bio, facts, interests */}
          <div className="mb-16 grid items-start gap-12 md:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
            <div>
              <div data-reveal="photo" className="max-w-[360px]">
                <div
                  ref={photoTiltRef}
                  className="border-[3px] border-black shadow-[8px_8px_0_#000] transition-shadow duration-300 hover:shadow-[8px_8px_0_#FF3300] motion-reduce:transition-none"
                >
                  <img
                    src={myPhoto}
                    alt="Jastin Lim"
                    loading="lazy"
                    decoding="async"
                    className="block aspect-[3/4] w-full object-cover"
                  />
                </div>
              </div>

              <div className="group relative mt-5 max-w-[360px]">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-3 border-[3px] border-black bg-black px-5 py-4 text-white no-underline shadow-[5px_5px_0_#FF3300] hover:shadow-[2px_2px_0_#FF3300] ${pressable}`}
                >
                  <IoLogoGithub size={28} aria-hidden="true" />
                  <span>
                    <span className="block text-[13px] font-bold tracking-[0.03em]"><RollText text="github.com/JazeL2304" /></span>
                    <span className="mt-0.5 block text-[11px] text-[#888]"><RollText text={contributionsText(total)} /></span>
                  </span>
                  <IoOpenOutline size={14} className="ml-auto text-[#888]" aria-hidden="true" />
                </a>
                <span aria-hidden="true" className={`${popup} left-3 group-focus-within:scale-100 group-focus-within:opacity-100`}>
                  {total === null ? (
                    'Contributions in the last year'
                  ) : (
                    <span className="flex items-baseline gap-2 whitespace-nowrap">
                      <span className="text-[24px] font-black leading-none tracking-[-0.03em] text-[#FF3300]">{total}</span>
                      contributions in the last year
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div>
              <p className="m-0 mb-10 text-[clamp(20px,2.2vw,28px)] font-bold leading-snug tracking-[-0.02em] text-black">
                Computer Science student at Universitas Multimedia Nusantara. Web developer at I Know You and freelance
                developer at Worklight, with fullstack experience from PT. Folks Global Group.
              </p>

              <h3 className={`${label} mb-3`}>/ Core facts</h3>
              <dl className="m-0 mb-10 grid gap-4 sm:grid-cols-2">
                {facts.map((f) => (
                  <div
                    key={f.label}
                    data-reveal="fact"
                    data-roll-host
                    tabIndex={0}
                    onPointerEnter={fitTooltip}
                    onFocus={fitTooltip}
                    className="group relative border-[3px] border-black bg-white p-4 shadow-[5px_5px_0_#000] outline-none transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[7px_7px_0_#000] focus-visible:-translate-y-1 focus-visible:shadow-[7px_7px_0_#FF3300] motion-reduce:transition-none"
                  >
                    <dt className="mb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#555]"><RollText text={f.label} /></dt>
                    <dd className="m-0 flex items-center gap-2 text-[15px] font-bold leading-snug text-black">
                      {f.status && <span className="nb-circle inline-block h-2.5 w-2.5 shrink-0 bg-[#22c55e]" aria-hidden="true" />}
                      <RollText text={f.value} />
                    </dd>
                    <dd role="tooltip" className={`${popup} left-3 m-0`}>
                      <FactPopup fact={f} />
                    </dd>
                  </div>
                ))}
              </dl>

              <h3 className={`${label} mb-3`}>/ Interests</h3>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {interests.map((tag) => (
                  <li
                    key={tag}
                    data-reveal="tag"
                    data-roll-host
                    tabIndex={0}
                    aria-describedby={`interest-${tag.replace(/\W+/g, '-')}`}
                    onPointerEnter={fitTooltip}
                    onFocus={fitTooltip}
                    className="group relative outline-none"
                  >
                    <span className="block border-[3px] border-black bg-black px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] text-white transition-[rotate,background-color,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-3 group-hover:bg-[#FF3300] group-hover:text-black group-focus-visible:-rotate-3 group-focus-visible:bg-[#FF3300] group-focus-visible:text-black [@media(hover:none)]:group-focus:-rotate-3 [@media(hover:none)]:group-focus:bg-[#FF3300] [@media(hover:none)]:group-focus:text-black motion-reduce:transition-none">
                      <RollText text={tag} />
                    </span>
                    <span
                      id={`interest-${tag.replace(/\W+/g, '-')}`}
                      role="tooltip"
                      className={`${popup} left-0 w-[220px]`}
                    >
                      {INTEREST_NOTES[tag]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* GitHub contributions (existing calendar) */}
          <div
            ref={activityRef}
            data-reveal="activity"
            className="mb-20 border-[3px] border-black bg-black p-6 text-white shadow-[8px_8px_0_#FF3300]"
          >
            <div className="mb-6 flex items-center gap-4 border-b border-[#222] pb-4">
              <IoLogoGithub size={36} aria-hidden="true" />
              <div>
                <div className="text-[18px] font-bold tracking-[0.02em]">Jastin Lim&apos;s GitHub Activity</div>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-[13px] text-[#FF3300] no-underline">
                  <RollText text="@JazeL2304" />
                </a>
              </div>
            </div>
            <div className="overflow-x-auto pb-3" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 #000' }}>
              <div className="relative flex min-w-[800px] justify-center">
                <GitHubCalendar
                  username="JazeL2304"
                  transformData={sumContributions}
                  colorScheme="dark"
                  blockSize={14}
                  blockMargin={5}
                  fontSize={14}
                  theme={{ dark: ['#1a1a1a', '#661400', '#a32000', '#cc2900', '#FF3300'] }}
                  showWeekdayLabels={true}
                  renderBlock={(block, activity) =>
                    React.cloneElement(block, {
                      'data-tooltip-id': 'react-tooltip',
                      'data-tooltip-content': `${activity.count} contributions on ${activity.date}`,
                    })
                  }
                />
                <ReactTooltip id="react-tooltip" effect="solid" style={{ zIndex: 10001 }} />
                <ContributionSnake ready={total !== null} trigger={activityRef} />
              </div>
            </div>
          </div>

          {/* Track record */}
          <h3 className={`${label} mb-5`}>/ Track record</h3>
          <ol className="m-0 flex list-none flex-col gap-5 p-0">
            {timeline.map((item) => (
              <li
                key={item.title + item.org}
                data-reveal="record"
                data-roll-host
                className={`group grid items-center gap-5 border-[3px] border-black bg-white p-5 transition-[translate,box-shadow] duration-200 hover:-translate-y-1.5 hover:shadow-[9px_9px_0_#FF3300] sm:grid-cols-[140px_1fr] sm:gap-8 md:p-6 motion-reduce:transition-none ${
                  item.active ? 'shadow-[6px_6px_0_#FF3300]' : 'shadow-[5px_5px_0_#000]'
                }`}
              >
                {/* Fixed 140px logo column; every logo, tall (UMN) or wide, is centred in a 64px-high box. */}
                <div className="flex h-16 w-[140px] items-center justify-center">
                  <img
                    src={item.logo}
                    alt={item.org}
                    loading="lazy"
                    className="block h-full w-full object-contain object-center transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 motion-reduce:transition-none"
                  />
                </div>
                <div>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h4 className="m-0 text-[18px] font-black tracking-[-0.02em] text-black"><RollText text={item.title} /></h4>
                    <span className={`text-[11px] font-bold uppercase tracking-[0.1em] ${item.active ? 'text-[#CC2900]' : 'text-[#555]'}`}>
                      {item.period}
                    </span>
                  </div>
                  <div className="mb-2 text-[13px] font-bold text-[#555]"><RollText text={item.org} /></div>
                  <p className="m-0 text-[14px] leading-relaxed text-[#555]">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

export default About;
