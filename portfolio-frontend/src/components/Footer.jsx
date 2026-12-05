import { IoLogoGithub, IoLogoLinkedin, IoLogoInstagram } from 'react-icons/io5';
import { scrollToTarget } from '../lib/motion';

const NAV_HEIGHT = 64;

const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificate', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

const socialLinks = [
  { label: 'LinkedIn', link: 'https://www.linkedin.com/in/jastin-lim-30a20228a/', Icon: IoLogoLinkedin },
  { label: 'GitHub', link: 'https://github.com/JazeL2304', Icon: IoLogoGithub },
  { label: 'Instagram', link: 'https://www.instagram.com/jast.lim/', Icon: IoLogoInstagram },
];

const linkClass =
  'text-[13px] font-bold uppercase tracking-[0.08em] text-white no-underline transition-colors duration-150 hover:text-[#FF3300] motion-reduce:transition-none';

function Footer() {
  const go = (e, id) => {
    e.preventDefault();
    scrollToTarget(`#${id}`, { offset: -NAV_HEIGHT });
  };

  return (
    <footer
      className="overflow-hidden border-t-[3px] border-[#FF3300] bg-black px-5 pb-8 pt-16 text-white md:px-10"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 grid gap-10 sm:grid-cols-2">
          <nav aria-label="Footer">
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[#888]">/ Pages</p>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} onClick={(e) => go(e, item.id)} className={linkClass}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[#888]">/ Socials</p>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {socialLinks.map(({ label, link, ...s }) => {
                const Icon = s.Icon;
                return (
                  <li key={label}>
                    <a href={link} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 ${linkClass}`}>
                      <Icon size={16} aria-hidden="true" />
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="m-0 select-none text-[clamp(160px,42vw,560px)] font-black leading-[0.8] tracking-[-0.07em] text-white"
        >
          JL<span className="text-[#FF3300]">.</span>
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-[#222] pt-6 text-[11px] font-bold uppercase tracking-[0.12em] text-[#888]">
          <span>© 2026 Jastin Lim</span>
          <span>Tangerang, Indonesia</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
