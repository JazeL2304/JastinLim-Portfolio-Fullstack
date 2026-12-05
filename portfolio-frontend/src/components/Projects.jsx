import { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { IoChevronBackOutline, IoChevronForwardOutline } from 'react-icons/io5';
import FolderCard from './FolderCard';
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
const Modal = memo(({ show, onClose, message }) => {
  if (!show) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)' }}
        onClick={onClose}
      />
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
          {message}
        </p>
        <button className="nb-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={onClose}>
          GOT IT
        </button>
      </div>
    </div>
  );
});

// ─── Project Detail Modal ────────────────────────────────────────
const ProjectDetailModal = memo(function ProjectDetailModal({ project, onClose, handleLinkClick }) {
  if (!project) return null;
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          border: '3px solid #000',
          boxShadow: '8px 8px 0 #000',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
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
                  <SiFigma size={12} /> VIEW DESIGN
                </button>
                <button
                  onClick={() => handleLinkClick(project.demoLink, 'Prototype Demo')}
                  className="nb-btn nb-btn-outline nb-border"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoFlashOutline size={12} /> PROTOTYPE
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleLinkClick(project.demoLink, 'Live Demo')}
                  className="nb-btn"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoOpenOutline size={12} /> LIVE DEMO
                </button>
                <button
                  onClick={() => handleLinkClick(project.githubLink, 'GitHub Repository')}
                  className="nb-btn nb-btn-outline nb-border"
                  style={{ fontSize: '12px', padding: '10px 20px' }}
                >
                  <IoCodeSlashOutline size={12} /> VIEW CODE
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

function Projects() {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [startIdx, setStartIdx] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [visibleItems, setVisibleItems] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setVisibleItems(1);
      } else if (window.innerWidth < 1024) {
        setVisibleItems(2);
      } else {
        setVisibleItems(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const projects = PROJECTS;

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const filters = ['All', 'Web App', 'Mobile App', 'Design', 'Game', 'Data Analytics'];

  const filteredProjects = useMemo(() =>
    selectedFilter === 'All' ? projects : projects.filter((p) => p.category === selectedFilter),
    [selectedFilter, projects]
  );

  // Reset carousel when filter changes
  const handleFilterChange = (filter) => {
    setSelectedFilter(filter);
    setStartIdx(0);
  };

  const maxStart = Math.max(0, filteredProjects.length - visibleItems);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setStartIdx((prev) => (prev >= maxStart ? 0 : prev + 1));
    }, 7000);
    return () => clearInterval(timer);
  }, [maxStart, isPaused]);

  // Preload all project images into browser memory to eliminate delay
  useEffect(() => {
    projects.forEach((p) => {
      if (p.image) {
        const img = new Image();
        img.src = p.image;
      }
    });
  }, [projects]);

  const canPrev = startIdx > 0;
  const canNext = startIdx < maxStart;
  const goPrev = () => setStartIdx((i) => Math.max(0, i - 1));
  const goNext = () => setStartIdx((i) => Math.min(maxStart, i + 1));

  const handleLinkClick = useCallback((link, type) => {
    if (!link || link.trim() === '') {
      setSelectedProjectId(null);
      setModalMessage(`Untuk sementara bagian ${type} belum tersedia`);
      setShowModal(true);
    } else {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const navBtn =
    'flex h-11 w-11 items-center justify-center border-[3px] border-black bg-black text-white shadow-[3px_3px_0_#000] ' +
    'transition-[transform,box-shadow,background-color] duration-150 motion-reduce:transition-none ' +
    'enabled:cursor-pointer enabled:hover:bg-[#FF3300] enabled:hover:text-black enabled:hover:translate-x-[2px] enabled:hover:translate-y-[2px] enabled:hover:shadow-[1px_1px_0_#000] ' +
    'disabled:cursor-not-allowed disabled:border-[#bbb] disabled:bg-[#ddd] disabled:text-[#888] disabled:shadow-none';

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
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-black">/ Projects</p>
            <h2 id="projects-title" className="m-0 text-[clamp(44px,8vw,112px)] font-black leading-[0.9] tracking-[-0.05em] text-black">
              Selected <span className="text-[#FF3300]">works.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 text-[12px] font-bold tabular-nums text-[#555]">
              {Math.min(startIdx + 1, filteredProjects.length)} – {Math.min(startIdx + visibleItems, filteredProjects.length)} / {filteredProjects.length}
            </span>
            <button type="button" onClick={goPrev} disabled={!canPrev} aria-label="Previous projects" className={navBtn}>
              <IoChevronBackOutline size={18} />
            </button>
            <button type="button" onClick={goNext} disabled={!canNext} aria-label="Next projects" className={navBtn}>
              <IoChevronForwardOutline size={18} />
            </button>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {filters.map((filter) => {
            const active = selectedFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleFilterChange(filter)}
                aria-pressed={active}
                className={`cursor-pointer border-[3px] border-black px-4 py-2 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors duration-150 motion-reduce:transition-none ${
                  active ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#FF3300]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Sliding track; top padding leaves room for screenshots lifting out of the folders. */}
        <div
          className="relative w-full overflow-hidden pb-3 pr-2 pt-14"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div
            className="projects-track"
            style={{ transform: `translateX(calc(-${startIdx} * (100% + 24px) / ${visibleItems}))` }}
          >
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="min-w-0"
                style={{ flex: `0 0 calc((100% - ${(visibleItems - 1) * 24}px) / ${visibleItems})` }}
              >
                <FolderCard project={project} onOpen={(p) => setSelectedProjectId(p.id)} />
              </div>
            ))}
          </div>
        </div>

        {maxStart > 0 && (
          <div className="mt-6 flex justify-center gap-1.5">
            {Array.from({ length: maxStart + 1 }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStartIdx(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === startIdx ? 'true' : undefined}
                className={`h-2.5 cursor-pointer border-2 border-black p-0 transition-[width] duration-200 motion-reduce:transition-none ${
                  i === startIdx ? 'w-7 bg-[#FF3300]' : 'w-2.5 bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;