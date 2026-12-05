// Folder-shaped project card: orange tab + back, a screenshot tucked inside, white front with the details.
// Hover lifts the screenshot out and drops the front a little (transform only; off for reduced motion).
const ease = 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

function FolderCard({ project, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      aria-label={`${project.title}, view details`}
      className="group relative block h-[420px] w-full cursor-pointer bg-transparent p-0 text-left focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-black"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {/* Tab */}
      <span className="absolute left-0 top-0 z-0 flex h-10 items-center border-[3px] border-b-0 border-black bg-[#FF3300] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-black">
        {project.category}
      </span>

      {/* Folder back */}
      <span className="absolute inset-x-0 bottom-0 top-[37px] z-0 block border-[3px] border-black bg-[#FF3300] shadow-[6px_6px_0_#000]" />

      {/* Screenshot sticking out of the folder */}
      <span
        className={`absolute inset-x-6 top-[64px] z-10 block h-[190px] overflow-hidden border-[3px] border-black bg-white -rotate-3 ${ease} motion-safe:group-hover:-translate-y-14 motion-safe:group-hover:-rotate-1`}
      >
        <img
          src={project.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="block h-full w-full object-cover object-top"
          draggable="false"
        />
      </span>

      {/* Front */}
      <span
        className={`absolute inset-x-0 bottom-0 z-20 flex h-[220px] flex-col border-[3px] border-black bg-white p-5 ${ease} motion-safe:group-hover:translate-y-2`}
      >
        <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#555]">
          <span className={`nb-circle inline-block h-2 w-2 ${project.status === 'Production' ? 'bg-[#22c55e]' : 'bg-[#555]'}`} aria-hidden="true" />
          {project.status}
        </span>
        <span className="mb-auto line-clamp-3 text-[19px] font-black leading-tight tracking-[-0.02em] text-black">
          {project.title}
        </span>
        <span className="mt-3 flex max-h-[54px] flex-wrap gap-1.5 overflow-hidden">
          {project.techStack.map((tech) => (
            <span key={tech} className="border-2 border-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-black">
              {tech}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}

export default FolderCard;
