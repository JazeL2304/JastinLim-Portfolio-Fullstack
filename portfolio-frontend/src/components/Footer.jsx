import { FaGithub, FaInstagram, FaLinkedin } from 'react-icons/fa';
import RollText from './RollText';
import { scrollToTarget } from '../lib/motion';

const NAV_HEIGHT = 64;

const pageLinks = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificate', label: 'Certificates' },
];

const followLinks = [
  { label: 'LinkedIn', link: 'https://www.linkedin.com/in/jastin-lim-30a20228a/', Icon: FaLinkedin },
  { label: 'GitHub', link: 'https://github.com/JazeL2304', Icon: FaGithub },
  { label: 'Instagram', link: 'https://www.instagram.com/jast.lim/', Icon: FaInstagram },
];

const heading = 'm-0 mb-3 text-[13px] font-bold text-[#888]';
// The icon takes the link colour (white, orange on hover) and lifts 2px with it.
const icon = 'shrink-0 transition-transform duration-600 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-0.5 motion-reduce:transition-none';
// Footer links turn orange on hover over 0.6s with the text roll's ease (cubic-bezier(0.19, 1, 0.22, 1)).
// Every row is 20px tall (inline-flex, centred) so the Pages and Follow columns line up with or without an icon.
const link = 'group inline-flex h-5 items-center gap-2.5 text-[13px] text-white no-underline transition-colors duration-600 ease-[cubic-bezier(0.19,1,0.22,1)] hover:text-[#FF3300] motion-reduce:transition-none';

function Footer() {
  const go = (e, id) => {
    e.preventDefault();
    scrollToTarget(`#${id}`, { offset: -NAV_HEIGHT });
  };

  return (
    <footer
      className="border-t-[3px] border-[#FF3300] bg-black px-10 pb-8 pt-12 text-white"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <p
            aria-label="Jastin Lim"
            className="m-0 select-none text-[clamp(72px,12vw,180px)] font-black leading-[0.8] tracking-[-0.06em] text-white"
          >
            JL<span className="text-[#FF3300]">.</span>
          </p>

          <div className="flex gap-12">
            <nav aria-label="Footer">
              <p className={heading}>Pages</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {pageLinks.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} onClick={(e) => go(e, item.id)} className={link}>
                      <RollText text={item.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className={heading}>Follow</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {followLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.label} (opens in a new tab)`}
                      className={link}
                    >
                      <item.Icon size={16} aria-hidden="true" className={icon} />
                      <RollText text={item.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="m-0 mt-8 text-[12px] text-[#888]">© 2026 Jastin Lim</p>
      </div>
    </footer>
  );
}

export default Footer;
