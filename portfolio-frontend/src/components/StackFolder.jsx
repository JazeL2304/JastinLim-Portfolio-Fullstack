// Folder with a black tab, real images tucked inside and a cover; shared by Projects and Certificates.
const ease = 'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

// Resting tilt and hover spread per paper slot (left, middle, right).
const POSE = [
  '-rotate-[5deg] -translate-x-3 motion-safe:group-hover:-translate-x-10 motion-safe:group-hover:-translate-y-8 motion-safe:group-hover:-rotate-[12deg]',
  'rotate-[1deg] motion-safe:group-hover:-translate-y-12 motion-safe:group-hover:rotate-0',
  'rotate-[6deg] translate-x-3 motion-safe:group-hover:translate-x-10 motion-safe:group-hover:-translate-y-8 motion-safe:group-hover:rotate-[12deg]',
];
const SLOTS = { 1: [1], 2: [0, 2], 3: [0, 1, 2] };

function StackFolder({ tab, images, open, onToggle, controls, label, children }) {
  const papers = images.slice(0, 3);
  const slots = SLOTS[papers.length] || [];

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={label}
      data-cursor="OPEN"
      className="group relative block h-[360px] w-full cursor-pointer bg-transparent p-0 text-left focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-black"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <span className="absolute left-0 top-0 flex h-10 items-center border-[3px] border-b-0 border-black bg-black px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
        {tab}
      </span>
      <span className="absolute inset-x-0 bottom-0 top-[37px] block border-[3px] border-black bg-black shadow-[6px_6px_0_#000]" />

      {papers.map((img, i) => (
        <span
          key={img.src}
          className={`absolute inset-x-10 top-[60px] block h-[170px] overflow-hidden border-[3px] border-black bg-white transition-transform ${ease} ${POSE[slots[i]]}`}
          style={{ zIndex: 10 + i }}
        >
          <img src={img.src} alt="" loading="lazy" decoding="async" draggable="false" className="block h-full w-full object-cover object-top" />
        </span>
      ))}

      <span
        className={`absolute inset-x-0 bottom-0 z-20 flex h-[170px] flex-col justify-end border-[3px] border-black p-5 transition-[transform,background-color,color] ${ease} ${
          open ? 'bg-black text-white motion-safe:translate-y-3' : 'bg-[#FF3300] text-black'
        }`}
      >
        {children}
      </span>
    </button>
  );
}

export default StackFolder;
