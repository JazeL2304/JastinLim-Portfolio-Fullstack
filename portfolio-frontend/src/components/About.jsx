import RollText from './RollText';
import React, { useCallback, useRef, useState } from 'react';
import myPhoto from '../assets/photo/FOTO_JASTIN_1.webp';
import worklightLogo from '../assets/logo/worklight.png';
import iknowyouLogo from '../assets/logo/iknowyou.png';
import folksLogo from '../assets/logo/folks.png';
import umnLogo from '../assets/logo/umn.png';
import { IoLogoGithub, IoOpenOutline } from 'react-icons/io5';
import { GitHubCalendar } from 'react-github-calendar';
import { Tooltip as ReactTooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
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

const timeline = [
  {
    title: 'Freelance Developer',
    org: 'PT Jadilah Terang Indonesia (Worklight)',
    period: 'Nov 2026 – Present',
    desc: 'Building the operations and integration modules of an internal ERP system with Laravel, PHP and MariaDB.',
    logo: worklightLogo,
    active: true,
  },
  {
    title: 'Web Developer',
    org: 'I Know You (PT Aku Fitra Padamu)',
    period: 'Aug 2026 – Dec 2026',
    desc: 'Frontend for Rumah Keluarga IKY, a family edutech platform with quizzes, certificates and a rank system. Next.js, React and Tailwind CSS.',
    logo: iknowyouLogo,
  },
  {
    title: 'Fullstack Developer Intern',
    org: 'PT. Folks Global Group',
    period: '2026',
    desc: 'Building and maintaining full-stack web applications. Collaborating with cross-functional teams to design, develop, and deploy scalable solutions for enterprise clients.',
    logo: folksLogo,
  },
  {
    title: 'Computer Science',
    org: 'Universitas Multimedia Nusantara (UMN)',
    period: '2023 – Present',
    desc: "Pursuing a Bachelor's degree in Computer Science with focus on software engineering, UI/UX design, and mobile development.",
    logo: umnLogo,
  },
];

const pressable =
  'nb-press transition-[transform,box-shadow] duration-150 motion-reduce:transition-none hover:translate-x-[3px] hover:translate-y-[3px]';

// "586 contributions in the last year" once the calendar has loaded; no number before that.
const contributionsText = (total) =>
  total === null ? 'Contributions in the last year' : `${total} contributions in the last year`;

function About() {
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

  return (
    <>
      <AboutIntro />

      <div className="bg-white px-5 py-24 md:px-10" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        <div className="mx-auto max-w-[1200px]">
          {/* Two columns: photo + GitHub card | bio, facts, interests */}
          <div className="mb-16 grid items-start gap-12 md:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
            <div>
              <img
                src={myPhoto}
                alt="Jastin Lim"
                loading="lazy"
                decoding="async"
                className="block aspect-[3/4] w-full max-w-[360px] border-[3px] border-black object-cover shadow-[8px_8px_0_#000]"
              />

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-5 flex max-w-[360px] items-center gap-3 border-[3px] border-black bg-black px-5 py-4 text-white no-underline shadow-[5px_5px_0_#FF3300] hover:shadow-[2px_2px_0_#FF3300] ${pressable}`}
              >
                <IoLogoGithub size={28} aria-hidden="true" />
                <span>
                  <span className="block text-[13px] font-bold tracking-[0.03em]"><RollText text="github.com/JazeL2304" /></span>
                  <span className="mt-0.5 block text-[11px] text-[#888]"><RollText text={contributionsText(total)} /></span>
                </span>
                <IoOpenOutline size={14} className="ml-auto text-[#888]" aria-hidden="true" />
              </a>
            </div>

            <div>
              <p className="m-0 mb-10 text-[clamp(20px,2.2vw,28px)] font-bold leading-snug tracking-[-0.02em] text-black">
                Computer Science student at Universitas Multimedia Nusantara. Web developer at I Know You and freelance
                developer at Worklight, with fullstack experience from PT. Folks Global Group.
              </p>

              <h3 className={`${label} mb-3`}>/ Core facts</h3>
              <dl className="m-0 mb-10 grid gap-4 sm:grid-cols-2">
                {facts.map((f) => (
                  <div key={f.label} data-roll-host className="border-[3px] border-black bg-white p-4 shadow-[5px_5px_0_#000]">
                    <dt className="mb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#555]"><RollText text={f.label} /></dt>
                    <dd className="m-0 flex items-center gap-2 text-[15px] font-bold leading-snug text-black">
                      {f.status && <span className="nb-circle inline-block h-2.5 w-2.5 shrink-0 bg-[#22c55e]" aria-hidden="true" />}
                      <RollText text={f.value} />
                    </dd>
                  </div>
                ))}
              </dl>

              <h3 className={`${label} mb-3`}>/ Interests</h3>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {interests.map((tag) => (
                  <li
                    key={tag}
                    data-roll-host
                    className="border-[3px] border-black bg-black px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] text-white"
                  >
                    <RollText text={tag} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* GitHub contributions (existing calendar) */}
          <div ref={activityRef} className="mb-20 border-[3px] border-black bg-black p-6 text-white shadow-[8px_8px_0_#FF3300]">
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
                data-roll-host
                className={`grid items-center gap-5 border-[3px] border-black bg-white p-5 sm:grid-cols-[140px_1fr] sm:gap-8 md:p-6 ${
                  item.active ? 'shadow-[6px_6px_0_#FF3300]' : 'shadow-[5px_5px_0_#000]'
                }`}
              >
                {/* Fixed 140px logo column; every logo, tall (UMN) or wide, is centred in a 64px-high box. */}
                <div className="flex h-16 w-[140px] items-center justify-center">
                  <img src={item.logo} alt={item.org} loading="lazy" className="block h-full w-full object-contain object-center" />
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
