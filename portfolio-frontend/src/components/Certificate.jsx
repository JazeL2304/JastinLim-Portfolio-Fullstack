import RollText from './RollText';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap, prefersReducedMotion } from '../lib/motion';
import {
  IoCloseOutline,
  IoChevronForwardOutline,
  IoRibbonOutline,
} from 'react-icons/io5';
import { certificates, issuers } from '../data/certificates';
import StackFolder from './StackFolder';
import RevealPanel from './RevealPanel';
import ModalShell from './ModalShell';

// ─── Detail Modal ──────────────────────────────────────────────────
function CertModal({ cert, onClose }) {
  return (
    <ModalShell data={cert} onClose={onClose} label="Certificate details" render={(cert) => (
      <div
        data-lenis-prevent
        style={{
          background: '#fff',
          border: '3px solid #000',
          boxShadow: '8px 8px 0 #000',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px 24px 16px',
          borderBottom: '2px solid #f0f0f0',
          display: 'flex', alignItems: 'flex-start', gap: '12px',
        }}>
          <IoRibbonOutline size={24} color="#FF3300" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 900, fontSize: '20px',
              color: '#000', margin: 0, marginBottom: '4px',
            }}>
              {cert.title}
            </h3>
            <p style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '13px', color: '#888', margin: 0,
            }}>
              {cert.issuer} • {cert.date}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
          >
            <IoCloseOutline size={22} color="#000" />
          </button>
        </div>

        {/* Certificate image */}
        <div style={{ padding: '16px 24px', borderBottom: '2px solid #f0f0f0' }}>
          <img
            src={cert.image}
            alt={cert.title}
            style={{
              width: '100%',
              display: 'block',
              border: '2px solid #eee',
              boxShadow: '4px 4px 0 #FF3300',
            }}
          />
        </div>

        {/* About this certification */}
        <div style={{ padding: '20px 24px 28px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '12px',
          }}>
            <IoRibbonOutline size={18} color="#000" />
            <span style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700, fontSize: '15px', color: '#000',
            }}>
              About this certification
            </span>
          </div>
          <p style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '14px', color: '#555', lineHeight: 1.7, margin: 0,
          }}>
            {cert.description}
          </p>
        </div>
      </div>
    )} />
  );
}

// ─── Issuer folders ────────────────────────────────────────────────
const MONTHS = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
const dateKey = (d) => {
  const [month, year] = d.toLowerCase().split(' ');
  return Number(year) * 12 + MONTHS.indexOf(month);
};

// One group per issuer, biggest first; dates stay in the data's own wording.
function groupByIssuer(list) {
  const groups = new Map();
  list.forEach((c) => {
    if (!groups.has(c.issuer)) groups.set(c.issuer, []);
    groups.get(c.issuer).push(c);
  });
  return [...groups.entries()]
    .map(([issuer, certs]) => {
      const sorted = [...certs].sort((a, b) => dateKey(a.date) - dateKey(b.date));
      const first = sorted[0].date;
      const last = sorted[sorted.length - 1].date;
      return { issuer, certs: sorted, range: first === last ? first : `${first} – ${last}` };
    })
    .sort((a, b) => b.certs.length - a.certs.length);
}

const ISSUERS = groupByIssuer(certificates);

// Logos are looked up by file name, so an issuer whose logo file is not there yet just shows its name.
const LOGO_FILES = import.meta.glob('../assets/logo/*.{png,svg,webp}', { eager: true, import: 'default' });
const logoFor = (issuer) => {
  const file = issuers[issuer]?.logo;
  return file ? LOGO_FILES[`../assets/logo/${file}`] : undefined;
};

function IssuerFolder({ group, open, onToggle }) {
  const logo = logoFor(group.issuer);
  return (
    <StackFolder
      tab={`${group.certs.length} ${group.certs.length === 1 ? 'certificate' : 'certificates'}`}
      images={group.certs.slice(-3).map((c) => ({ src: c.image }))}
      open={open}
      onToggle={onToggle}
      controls="issuer-certificates"
      label={`${group.issuer}, ${group.certs.length} certificates`}
    >
      {logo && (
        <span className="mb-3 inline-flex h-11 w-fit items-center border-[3px] border-black bg-white px-3">
          <img src={logo} alt="" className="block max-h-7 w-auto max-w-[120px] object-contain" draggable="false" />
        </span>
      )}
      <span className="text-[clamp(32px,4vw,48px)] font-black leading-[0.9] tracking-[-0.04em]"><RollText text={group.issuer} className="leading-[1.15]" /></span>
      <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em]">{group.range}</span>
    </StackFolder>
  );
}

// ─── Hover preview ─────────────────────────────────────────────────
// A certificate image that trails the mouse over list rows. Mouse only: touch and coarse pointers get nothing.
// Rendered in <body> so `position: fixed` is not trapped by a transformed ancestor.
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const PREVIEW_W = 280;
const GAP = 24;

function useCursorPreview() {
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const moveRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    gsap.set(box, { autoAlpha: 0, scale: 0.6, transformOrigin: '0% 50%' });
    const xTo = gsap.quickTo(box, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(box, 'y', { duration: 0.35, ease: 'power3' });
    moveRef.current = { xTo, yTo };
    return () => gsap.killTweensOf(box);
  }, []);

  const place = (e, instant) => {
    const box = boxRef.current;
    const h = box.offsetHeight || 200;
    const right = e.clientX + GAP + PREVIEW_W < window.innerWidth;
    const x = right ? e.clientX + GAP : e.clientX - GAP - PREVIEW_W;
    const y = Math.min(Math.max(e.clientY - h / 2, 72), window.innerHeight - h - 8);
    if (instant || prefersReducedMotion()) gsap.set(box, { x, y, transformOrigin: right ? '0% 50%' : '100% 50%' });
    else { moveRef.current.xTo(x); moveRef.current.yTo(y); }
  };

  const hide = useCallback(() => {
    const reduced = prefersReducedMotion();
    gsap.to(boxRef.current, { autoAlpha: 0, scale: reduced ? 1 : 0.6, duration: reduced ? 0.15 : 0.2, ease: 'power2.in', overwrite: 'auto' });
  }, []);

  const rowProps = (cert) => ({
    onPointerEnter: (e) => {
      if (e.pointerType !== 'mouse' || !window.matchMedia(FINE_POINTER).matches) return;
      imgRef.current.src = cert.image;
      place(e, true);
      const reduced = prefersReducedMotion();
      gsap.fromTo(
        boxRef.current,
        { autoAlpha: 0, scale: reduced ? 1 : 0.6 },
        { autoAlpha: 1, scale: 1, duration: reduced ? 0.15 : 0.3, ease: 'back.out(1.6)', overwrite: 'auto' },
      );
    },
    onPointerMove: (e) => {
      if (e.pointerType === 'mouse') place(e, false);
    },
    onPointerLeave: hide,
  });

  const preview = createPortal(
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9000] border-[3px] border-black bg-white shadow-[6px_6px_0_#000]"
      style={{ width: PREVIEW_W, visibility: 'hidden' }}
    >
      <img ref={imgRef} alt="" className="block h-auto w-full" />
    </div>,
    document.body,
  );

  return { preview, rowProps, hide };
}

// ─── Main Component ────────────────────────────────────────────────
function Certificate() {
  const [selectedCert, setSelectedCert] = useState(null);
  const [openIssuer, setOpenIssuer] = useState(null);
  const { preview, rowProps, hide: hidePreview } = useCursorPreview();

  // A row can unmount under the cursor (list closed or swapped) without a pointerleave.
  useEffect(() => {
    hidePreview();
  }, [openIssuer, hidePreview]);

  return (
    <section
      aria-labelledby="certificates-title"
      className="bg-white px-5 py-24 md:px-10 md:py-32"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <CertModal cert={selectedCert} onClose={() => setSelectedCert(null)} />
      {preview}

      <div className="mx-auto max-w-[1200px]">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="m-0 mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-black">/ Certificates</p>
            <h2 id="certificates-title" className="m-0 text-[clamp(44px,8vw,112px)] font-black leading-[0.9] tracking-[-0.05em] text-black">
              Credentials<span className="text-[#FF3300]">.</span>
            </h2>
          </div>
          <p className="m-0 max-w-[280px] text-[14px] leading-relaxed text-[#555]">
            {certificates.length} certificates from {ISSUERS.length} issuers. Open a folder to see them.
          </p>
        </div>

        {/* 1 column on phones, 2 on tablets, 3 from 1024px; a short last row sits in the middle. */}
        <div className="flex flex-wrap justify-center gap-10 pt-6 sm:gap-8">
          {ISSUERS.map((g) => (
            <div key={g.issuer} className="w-full sm:w-[calc((100%-2rem)/2)] lg:w-[calc((100%-4rem)/3)]">
              <IssuerFolder
                group={g}
                open={openIssuer === g.issuer}
                onToggle={() => setOpenIssuer((cur) => (cur === g.issuer ? null : g.issuer))}
              />
            </div>
          ))}
        </div>

        <RevealPanel
          id="issuer-certificates"
          activeKey={openIssuer}
          render={(issuer) => {
            const openGroup = ISSUERS.find((g) => g.issuer === issuer);
            return (
            <div className="border-[3px] border-black bg-white shadow-[8px_8px_0_#000]">
              <div className="flex items-center justify-between border-b-[3px] border-black bg-black px-5 py-3 text-white">
                <h3 className="m-0 text-[13px] font-bold uppercase tracking-[0.12em]">
                  {openGroup.issuer} / {openGroup.certs.length}
                </h3>
                <button
                  type="button"
                  onClick={() => setOpenIssuer(null)}
                  aria-label="Close list"
                  className="flex cursor-pointer items-center bg-transparent p-1 text-white hover:text-[#FF3300]"
                >
                  <IoCloseOutline size={22} />
                </button>
              </div>
              <ul className="m-0 list-none p-0">
                {openGroup.certs.map((c) => (
                  <li key={c.id} data-reveal-item className="border-b-2 border-[#eee] last:border-b-0">
                    <button
                      type="button"
                      {...rowProps(c)}
                      data-cursor="VIEW"
                      onClick={() => {
                        hidePreview();
                        setSelectedCert(c);
                      }}
                      className="flex w-full cursor-pointer items-center gap-4 bg-white px-5 py-4 text-left transition-colors duration-150 hover:bg-[#f5f5f5] motion-reduce:transition-none"
                    >
                      <IoRibbonOutline size={20} className="shrink-0 text-[#CC2900]" aria-hidden="true" />
                      <span className="flex-1 text-[15px] font-bold text-black"><RollText text={c.title} /></span>
                      <span className="hidden text-[11px] font-bold uppercase tracking-[0.1em] text-[#555] sm:block"><RollText text={c.date} /></span>
                      <IoChevronForwardOutline size={18} className="shrink-0 text-black" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            );
          }}
        />
      </div>
    </section>
  );
}

export default Certificate;
