import RollText from './RollText';
import { useState, useEffect, useCallback, useRef } from 'react';
import { IoLogoGithub } from 'react-icons/io5';
import cvFile from '../assets/cv/Jastin Lim-resume.pdf';
import { gsap, scrollToTarget } from '../lib/motion';

const NAV_HEIGHT = 64;
const GITHUB_URL = 'https://github.com/JazeL2304';

const navItems = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificate', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

const resumeBtn =
  'nb-press inline-flex items-center justify-center bg-[#FF3300] text-black border-[3px] border-black ' +
  'px-5 py-2 text-[12px] font-bold tracking-[0.08em] uppercase cursor-pointer ' +
  'shadow-[4px_4px_0_#fff] transition-[transform,box-shadow] duration-150 ' +
  'hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[2px_2px_0_#fff] ' +
  'motion-reduce:transition-none ' +
  'focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#FF3300]';

// Menu text turns orange on hover over 0.6s with the roll's ease.
const linkColor = 'transition-colors duration-600 ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none hover:text-[#FF3300]';

// Thin wavy orange line under the active menu item, drawn in with DrawSVG when it becomes active.
function ActiveSquiggle({ active }) {
  const pathRef = useRef(null);

  useEffect(() => {
    const path = pathRef.current;
    if (active) gsap.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'expo.out', overwrite: true });
    else gsap.to(path, { drawSVG: '100% 100%', duration: 0.35, ease: 'power2.in', overwrite: true });
  }, [active]);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-2 left-0 h-[7px] w-full overflow-visible"
    >
      <path
        ref={pathRef}
        d="M1 4 Q 7.1 0.5 13.3 4 T 25.6 4 T 37.8 4 T 50 4 T 62.3 4 T 74.5 4 T 86.8 4 T 99 4"
        fill="none"
        stroke="#FF3300"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ strokeDasharray: '0 1' }}
      />
    </svg>
  );
}

const focusRing =
  'focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#FF3300]';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const ids = ['home', ...navItems.map((item) => item.id)];
    const handleScroll = () => {
      const line = NAV_HEIGHT + 40;
      const current = ids.find((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top <= line && rect.bottom >= line;
      });
      setActiveSection(current || '');
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  const goTo = useCallback((id) => {
    setIsMenuOpen(false);
    scrollToTarget(`#${id}`, { offset: id === 'home' ? 0 : -NAV_HEIGHT });
  }, []);

  const handleResumeClick = () => {
    window.open(cvFile, '_blank');
    setIsMenuOpen(false);
  };

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 top-0 z-[1000] bg-black border-b-[3px] border-black"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        {/* Logo */}
        <button
          type="button"
          onClick={() => goTo('home')}
          aria-label="Jastin Lim, back to top"
          className={`cursor-pointer bg-transparent p-0 text-[28px] font-black leading-none tracking-[-0.04em] text-white ${focusRing}`}
        >
          <RollText text="JL" /><span className="text-[#FF3300]">.</span>
        </button>

        {/* Desktop menu */}
        <div className="hidden items-center gap-7 md:flex lg:gap-9">
          <ul className="m-0 flex list-none items-center gap-6 p-0 lg:gap-8">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`cursor-pointer bg-transparent px-0 py-1 text-[13px] font-bold uppercase tracking-[0.06em] ${linkColor} ${focusRing} ${
                      active ? 'text-[#FF3300]' : 'text-white'
                    }`}
                  >
                    <span className="relative inline-block">
                      <RollText text={item.label} />
                      <ActiveSquiggle active={active} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className={`flex items-center text-white transition-colors duration-150 motion-reduce:transition-none hover:text-[#FF3300] ${focusRing}`}
          >
            <IoLogoGithub size={22} />
          </a>

          <button type="button" onClick={handleResumeClick} className={resumeBtn}>
            <RollText text="Resume" />
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          className={`flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-[5px] border-[3px] border-white bg-transparent md:hidden ${focusRing}`}
        >
          <span
            className={`block h-[3px] w-5 bg-white transition-transform duration-200 motion-reduce:transition-none ${
              isMenuOpen ? 'translate-y-[8px] rotate-45' : ''
            }`}
          />
          <span
            className={`block h-[3px] w-5 bg-white transition-opacity duration-200 motion-reduce:transition-none ${
              isMenuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`block h-[3px] w-5 bg-white transition-transform duration-200 motion-reduce:transition-none ${
              isMenuOpen ? '-translate-y-[8px] -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div id="mobile-menu" className="border-t-[3px] border-[#FF3300] bg-black px-5 pb-6 pt-2 md:hidden">
          <ul className="m-0 list-none p-0">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <li key={item.id} className="border-b border-[#222]">
                  <button
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`block w-full cursor-pointer bg-transparent py-3 text-left text-[22px] font-black uppercase tracking-[-0.02em] ${linkColor} ${focusRing} ${
                      active ? 'text-[#FF3300]' : 'text-white'
                    }`}
                  >
                    <span className="relative inline-block">
                      <RollText text={item.label} />
                      <ActiveSquiggle active={active} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex items-center gap-5">
            <button type="button" onClick={handleResumeClick} className={resumeBtn}>
              <RollText text="Resume" />
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.06em] text-white ${linkColor} ${focusRing}`}
            >
              <IoLogoGithub size={22} aria-hidden="true" /> <RollText text="GitHub" />
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
