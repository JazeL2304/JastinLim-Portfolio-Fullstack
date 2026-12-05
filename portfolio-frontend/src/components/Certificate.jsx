import { useState } from 'react';
import {
  IoCloseOutline,
  IoChevronForwardOutline,
  IoRibbonOutline,
} from 'react-icons/io5';
import { certificates } from '../data/certificates';

// ─── Detail Modal ──────────────────────────────────────────────────
function CertModal({ cert, onClose }) {
  if (!cert) return null;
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
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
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
    </div>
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

const motionEase = 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';
// Resting tilt and hover spread for up to three papers.
const PAPER_POSE = [
  '-rotate-[5deg] -translate-x-3 motion-safe:group-hover:-translate-x-10 motion-safe:group-hover:-translate-y-8 motion-safe:group-hover:-rotate-[12deg]',
  'rotate-[1deg] motion-safe:group-hover:-translate-y-12 motion-safe:group-hover:rotate-0',
  'rotate-[6deg] translate-x-3 motion-safe:group-hover:translate-x-10 motion-safe:group-hover:-translate-y-8 motion-safe:group-hover:rotate-[12deg]',
];

function IssuerFolder({ group, open, onToggle }) {
  const papers = group.certs.slice(0, 3);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="issuer-certificates"
      className="group relative block h-[360px] w-full cursor-pointer bg-transparent p-0 text-left focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <span className="absolute left-0 top-0 flex h-10 items-center border-[3px] border-b-0 border-black bg-black px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
        {group.certs.length} {group.certs.length === 1 ? 'certificate' : 'certificates'}
      </span>
      <span className="absolute inset-x-0 bottom-0 top-[37px] block border-[3px] border-black bg-black shadow-[6px_6px_0_#000]" />

      {papers.map((c, i) => (
        <span
          key={c.id}
          className={`absolute inset-x-10 top-[60px] block h-[170px] border-[3px] border-black bg-white p-3 ${motionEase} ${PAPER_POSE[papers.length === 2 ? i * 2 : i]}`}
          style={{ zIndex: 10 + i }}
        >
          <span className="line-clamp-2 text-[11px] font-bold uppercase leading-snug tracking-[0.04em] text-black">{c.title}</span>
          <span className="mt-3 block h-1.5 w-3/4 bg-[#f5f5f5]" />
          <span className="mt-2 block h-1.5 w-1/2 bg-[#f5f5f5]" />
        </span>
      ))}

      <span
        className={`absolute inset-x-0 bottom-0 z-20 flex h-[170px] flex-col justify-end border-[3px] border-black p-5 ${
          open ? 'bg-black text-white' : 'bg-[#FF3300] text-black'
        } transition-colors duration-150 motion-reduce:transition-none`}
      >
        <span className="text-[clamp(32px,4vw,48px)] font-black leading-[0.9] tracking-[-0.04em]">{group.issuer}</span>
        <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em]">{group.range}</span>
      </span>
    </button>
  );
}

// ─── Main Component ────────────────────────────────────────────────
function Certificate() {
  const [selectedCert, setSelectedCert] = useState(null);
  const [openIssuer, setOpenIssuer] = useState(null);
  const openGroup = ISSUERS.find((g) => g.issuer === openIssuer);

  return (
    <section
      aria-labelledby="certificates-title"
      className="bg-white px-5 py-24 md:px-10 md:py-32"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <CertModal cert={selectedCert} onClose={() => setSelectedCert(null)} />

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

        <div className="grid gap-10 pt-6 md:grid-cols-3 md:gap-8">
          {ISSUERS.map((g) => (
            <IssuerFolder
              key={g.issuer}
              group={g}
              open={openIssuer === g.issuer}
              onToggle={() => setOpenIssuer((cur) => (cur === g.issuer ? null : g.issuer))}
            />
          ))}
        </div>

        <div id="issuer-certificates" aria-live="polite">
          {openGroup && (
            <div className="mt-12 border-[3px] border-black bg-white shadow-[8px_8px_0_#000]">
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
                  <li key={c.id} className="border-b-2 border-[#eee] last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(c)}
                      className="flex w-full cursor-pointer items-center gap-4 bg-white px-5 py-4 text-left transition-colors duration-150 hover:bg-[#f5f5f5] motion-reduce:transition-none"
                    >
                      <IoRibbonOutline size={20} className="shrink-0 text-[#CC2900]" aria-hidden="true" />
                      <span className="flex-1 text-[15px] font-bold text-black">{c.title}</span>
                      <span className="hidden text-[11px] font-bold uppercase tracking-[0.1em] text-[#555] sm:block">{c.date}</span>
                      <IoChevronForwardOutline size={18} className="shrink-0 text-black" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Certificate;
