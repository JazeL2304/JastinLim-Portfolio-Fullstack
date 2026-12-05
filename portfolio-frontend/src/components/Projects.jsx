import RollText from './RollText';
import { useState, useMemo, useCallback, memo } from 'react';
import StackFolder from './StackFolder';
import RevealPanel from './RevealPanel';
import ModalShell from './ModalShell';
import {
  IoLogoGithub,
  IoOpenOutline,
  IoCodeSlashOutline,
  IoFlashOutline,
  IoCloseOutline,
  IoAlertCircleOutline,
  IoLayersOutline,
} from 'react-icons/io5';
import { SiFigma } from 'react-icons/si';
import { projects as PROJECTS } from '../data/projects';

// Modal
const Modal = memo(({ show, onClose, message }) => (
  <ModalShell
    data={show ? message : null}
    onClose={onClose}
    zIndex={10000}
    backdrop="rgba(0,0,0,0.7)"
    label="Notice"
    render={(msg) => (
      <div
        style={{
          position: 'relative',
          background: '#fff',
          border: '3px solid #000',
          boxShadow: '8px 8px 0 #000',
          padding: '40px 32px',
          maxWidth: '400px',
          width: '100%',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
          }}
        >
          <IoCloseOutline size={24} />
        </button>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <IoAlertCircleOutline size={48} color="#FF3300" />
        </div>
        <h3
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: '20px',
            textAlign: 'center',
            marginBottom: '12px',
            color: '#000',
          }}
        >
          NOTICE
        </h3>
        <p
          style={{
            fontSize: '14px',
            color: '#555',
            textAlign: 'center',
            marginBottom: '24px',
            lineHeight: 1.6,
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        >
          {msg}
        </p>
        <button className="nb-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={onClose}>
          <RollText text="GOT IT" alt="#fff" />
        </button>
      </div>
    )}
  />
));

// ─── Project Detail Modal ────────────────────────────────────────
const ProjectDetailModal = memo(function ProjectDetailModal({ project, onClose, handleLinkClick }) {
  return (
    <ModalShell data={project} onClose={onClose} label="Project details" render={(project) => (
      <div
        data-lenis-prevent
        style={{
          background: '#fff',
          border: '3px solid #000',
          boxShadow: '8px 8px 0 #000',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '2px solid #f0f0f0',
          display: 'flex', alignItems: 'flex-start', gap: '12px',
        }}>
          <IoLayersOutline size={22} color="#FF3300" style={{ flexShrink: 0, marginTop: '3px' }} />
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 900, fontSize: '18px',
              color: '#000', margin: 0, marginBottom: '4px',
            }}>
              {project.title}
            </h3>
            <span style={{
              display: 'inline-block',
              background: '#000', color: '#fff',
              fontSize: '10px', fontWeight: 700, padding: '2px 8px',
              fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '0.05em',
            }}>
              {project.status.toUpperCase()}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' }}
          >
            <IoCloseOutline size={22} color="#000" />
          </button>
        </div>

        {/* Image */}
        <div style={{ borderBottom: '2px solid #f0f0f0', overflow: 'hidden', height: '260px' }}>
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              style={{
                width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                objectPosition: project.id === 4 ? 'center 30%' : project.id === 6 ? 'center top' : 'center center',
              }}
            />
          ) : (
            <div style={{
              height: '100%', background: '#111',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <project.icon size={64} color="#FF3300" />
            </div>
          )}
        </div>

        {/* Tech stack */}
        <div style={{ padding: '16px 24px', borderBottom: '2px solid #f0f0f0', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {project.techStack.map((tech, i) => (
            <span key={i} className="nb-tag-outline" style={{ fontSize: '11px' }}>{tech}</span>
          ))}
        </div>

        {/* About this project */}
        <div style={{ padding: '16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <IoLayersOutline size={16} color="#000" />
            <span style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700, fontSize: '14px', color: '#000',
            }}>About this project</span>
          </div>
          <p style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '13px', color: '#555', lineHeight: 1.7, margin: '0 0 20px',
          }}>
            {project.description}
          </p>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {project.isFigma ? (
              <>
                <button
                  onClick={() => handleLinkClick(project.figmaLink, 'Figma Design')}
                  className="nb-btn"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <SiFigma size={12} /> <RollText text="VIEW DESIGN" alt="#fff" />
                </button>
                <button
                  onClick={() => handleLinkClick(project.demoLink, 'Prototype Demo')}
                  className="nb-btn nb-btn-outline nb-border"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoFlashOutline size={12} /> <RollText text="PROTOTYPE" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleLinkClick(project.demoLink, 'Live Demo')}
                  className="nb-btn"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoOpenOutline size={12} /> <RollText text="LIVE DEMO" alt="#fff" />
                </button>
                <button
                  onClick={() => handleLinkClick(project.githubLink, 'GitHub Repository')}
                  className="nb-btn nb-btn-outline nb-border"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoCodeSlashOutline size={12} /> <RollText text="VIEW CODE" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    )} />
  );
});

// Item width for a centred flex-wrap row: 1 column on phones, 2 from 640px, 3 from 1024px (gap 2rem).
const CENTERED_ITEM = 'w-full sm:w-[calc((100%-2rem)/2)] lg:w-[calc((100%-4rem)/3)]';

// One album per category that has projects, in this order.
const CATEGORY_ORDER = ['Web App', 'Mobile App', 'Design', 'Game', 'Data Analytics'];
const ALBUMS = CATEGORY_ORDER.map((category) => ({
  category,
  items: PROJECTS.filter((p) => p.category === category),
})).filter((a) => a.items.length > 0);

const ProjectCard = memo(function ProjectCard({ project, onOpen }) {
  return (
    <button
      type="button"
      data-reveal-item
      onClick={() => onOpen(project.id)}
      aria-label={`${project.title}, view details`}
      className="nb-press group flex w-full cursor-pointer flex-col sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] border-[3px] border-black bg-white p-0 text-left shadow-[5px_5px_0_#000] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#000] motion-reduce:transition-none focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <span className="block aspect-[16/10] w-full overflow-hidden border-b-[3px] border-black bg-[#111]">
        {project.image ? (
          <img src={project.image} alt="" loading="lazy" decoding="async" draggable="false" className="block h-full w-full object-cover object-top" />
        ) : (
          <span className="flex h-full items-center justify-center">
            <project.icon size={48} color="#FF3300" />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col p-4">
        <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#555]">
          <span className={`nb-circle inline-block h-2 w-2 ${project.status === 'Production' ? 'bg-[#22c55e]' : 'bg-[#555]'}`} aria-hidden="true" />
          {project.status}
        </span>
        <span className="mb-3 text-[17px] font-black leading-tight tracking-[-0.02em] text-black"><RollText text={project.title} /></span>
        <span className="mt-auto flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <span key={tech} className="border-2 border-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-black">
              {tech}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
});

function Projects() {
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [openCategory, setOpenCategory] = useState(null);

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) || null,
    [selectedProjectId],
  );

  const handleLinkClick = useCallback((link, type) => {
    if (!link || link.trim() === '') {
      setSelectedProjectId(null);
      setModalMessage(`Untuk sementara bagian ${type} belum tersedia`);
      setShowModal(true);
    } else {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const renderAlbum = (category) => {
    const album = ALBUMS.find((a) => a.category === category);
    return (
      <div className="border-[3px] border-black bg-white shadow-[8px_8px_0_#000]">
        <div className="flex items-center justify-between border-b-[3px] border-black bg-black px-5 py-3 text-white">
          <h3 className="m-0 text-[13px] font-bold uppercase tracking-[0.12em]">
            {album.category} / {album.items.length}
          </h3>
          <button
            type="button"
            onClick={() => setOpenCategory(null)}
            aria-label="Close album"
            className="flex cursor-pointer items-center bg-transparent p-1 text-white hover:text-[#FF3300]"
          >
            <IoCloseOutline size={22} />
          </button>
        </div>
        {/* Fixed-width cards in a centred wrap: a short last row sits in the middle; cards in a row stretch to one height. */}
        <div className="flex flex-wrap items-stretch justify-center gap-6 p-5 md:p-8">
          {album.items.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={setSelectedProjectId} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="projects-title"
      className="bg-[#f5f5f5] px-5 py-24 md:px-10 md:py-32"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <Modal show={showModal} onClose={() => setShowModal(false)} message={modalMessage} />
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        handleLinkClick={handleLinkClick}
      />

      <div className="mx-auto max-w-[1200px]">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-black">/ Projects</p>
            <h2 id="projects-title" className="m-0 text-[clamp(44px,8vw,112px)] font-black leading-[0.9] tracking-[-0.05em] text-black">
              Selected <span className="text-[#FF3300]">works.</span>
            </h2>
          </div>
          <p className="m-0 max-w-[280px] text-[14px] leading-relaxed text-[#555]">
            {PROJECTS.length} projects in {ALBUMS.length} albums. Open a folder to see them.
          </p>
        </div>

        {/* Fixed-width items in a centred wrap, so a short last row sits in the middle. */}
        <div className="flex flex-wrap justify-center gap-10 pt-6 sm:gap-8">
          {ALBUMS.map((a) => (
            <div key={a.category} className={CENTERED_ITEM}>
            <StackFolder
              tab={`${a.items.length} ${a.items.length === 1 ? 'project' : 'projects'}`}
              images={a.items.filter((p) => p.image).slice(0, 3).map((p) => ({ src: p.image }))}
              open={openCategory === a.category}
              onToggle={() => setOpenCategory((cur) => (cur === a.category ? null : a.category))}
              controls="project-album"
              label={`${a.category}, ${a.items.length} projects`}
            >
              <span className="text-[clamp(30px,3.6vw,44px)] font-black leading-[0.9] tracking-[-0.04em]"><RollText text={a.category} alt="#fff" className="leading-[1.05]" /></span>
            </StackFolder>
            </div>
          ))}
        </div>

        <RevealPanel id="project-album" activeKey={openCategory} render={renderAlbum} />
      </div>
    </section>
  );
}

export default Projects;
