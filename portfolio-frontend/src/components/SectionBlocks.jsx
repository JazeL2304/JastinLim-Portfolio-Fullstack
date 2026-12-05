import RollText from './RollText';
import { IoArrowDownOutline } from 'react-icons/io5';
import { projects } from '../data/projects';
import { certificates } from '../data/certificates';
import { scrollToTarget } from '../lib/motion';

const NAV_HEIGHT = 64;

const BLOCKS = [
  { id: 'projects', word: 'Projects', count: projects.length, unit: 'projects', tone: 'bg-black text-white' },
  { id: 'certificate', word: 'Certificates', count: certificates.length, unit: 'certificates', tone: 'bg-[#FF3300] text-black' },
];

function SectionBlocks() {
  const go = (e, id) => {
    e.preventDefault();
    scrollToTarget(`#${id}`, { offset: -NAV_HEIGHT });
  };

  return (
    <nav aria-label="Work" className="bg-[#f5f5f5] px-5 py-16 md:px-10 md:py-24" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="mx-auto grid max-w-[1200px] gap-6 md:grid-cols-2 md:gap-8">
        {BLOCKS.map((b) => (
          <a
            key={b.id}
            href={`#${b.id}`}
            onClick={(e) => go(e, b.id)}
            className={`nb-press group flex min-h-[260px] flex-col justify-between border-[3px] border-black p-6 no-underline shadow-[8px_8px_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[2px_2px_0_#000] focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-black motion-reduce:transition-none md:min-h-[360px] md:p-8 ${b.tone}`}
          >
            <span className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.15em]">
              <RollText text={`/ ${b.count} ${b.unit}`} />
              <IoArrowDownOutline size={22} aria-hidden="true" />
            </span>
            <span className="block text-[clamp(40px,5.2vw,84px)] font-black uppercase leading-[0.86] tracking-[-0.05em] [overflow-wrap:anywhere]">
              <RollText text={b.word} />
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export default SectionBlocks;
