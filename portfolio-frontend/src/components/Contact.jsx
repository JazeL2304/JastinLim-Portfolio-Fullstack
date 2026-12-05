import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  IoMailOutline,
  IoLocationOutline,
  IoLogoGithub,
  IoLogoLinkedin,
  IoSendOutline,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
  IoCloseOutline,
} from 'react-icons/io5';
import myPhoto from '../assets/photo/FOTO_JASTIN_1.webp';
import { useReducedMotion } from '../lib/motion';

const Lanyard = lazy(() => import('./Lanyard'));

// ─── Result Modal ──────────────────────────────────────────────────
function ResultModal({ type, message, onClose }) {
  if (!type) return null;
  const isSuccess = type === 'success';
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      }}
    >
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)' }}
        onClick={onClose}
      />
      <div
        style={{
          position: 'relative',
          background: '#111',
          border: '3px solid #fff',
          boxShadow: '8px 8px 0 #FF3300',
          padding: '40px 32px',
          maxWidth: '420px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '12px', right: '12px',
            background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
          }}
        >
          <IoCloseOutline size={24} color="#fff" />
        </button>
        <div style={{ marginBottom: '16px' }}>
          {isSuccess
            ? <IoCheckmarkCircleOutline size={56} color="#22c55e" />
            : <IoCloseCircleOutline size={56} color="#FF3300" />}
        </div>
        <h3 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 900, fontSize: '22px', color: '#fff',
          marginBottom: '12px', marginTop: 0,
        }}>
          {isSuccess ? 'MESSAGE SENT!' : 'OOPS!'}
        </h3>
        <p style={{
          fontSize: '14px', color: '#888', lineHeight: 1.6,
          marginBottom: '24px', fontFamily: "'Space Grotesk', sans-serif",
        }}>
          {message}
        </p>
        <button className="nb-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={onClose}>
          GOT IT
        </button>
      </div>
    </div>
  );
}

// Mounts children only once the placeholder is near the viewport, so three.js and the lanyard load late.
function WhenNear({ children, fallback, margin = '600px' }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);

  return (
    <div ref={ref} className="h-full w-full">
      {near ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}

const field =
  'block w-full border-[3px] border-[#333] bg-[#111] px-4 py-3 text-[15px] text-white placeholder:text-[#666] ' +
  'outline-none transition-colors duration-150 focus:border-[#FF3300] motion-reduce:transition-none disabled:opacity-60';
const fieldLabel = 'mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#888]';

// ─── Main Component ────────────────────────────────────────────────
function Contact() {
  const reduced = useReducedMotion();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null); // { type: 'success'|'error', message: '' }

  const contactItems = [
    { label: 'Email', Icon: IoMailOutline, value: 'jastinlim2304@gmail.com', link: 'https://mail.google.com/mail/?view=cm&fs=1&to=jastinlim2304@gmail.com' },
    { label: 'Location', Icon: IoLocationOutline, value: 'Tangerang, Indonesia', link: 'https://www.google.com/maps/place/Tangerang,+Banten,+Indonesia' },
    { label: 'LinkedIn', Icon: IoLogoLinkedin, value: 'Jastin Lim', link: 'https://www.linkedin.com/in/jastin-lim-30a20228a/' },
    { label: 'GitHub', Icon: IoLogoGithub, value: '@JazeL2304', link: 'https://github.com/JazeL2304' },
  ];

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const sendEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: 'e5e8d917-86ed-4390-98ce-15d309750dec',
          name: formData.name,
          email: formData.email,
          message: formData.message,
          to: 'jastinlim2304@gmail.com',
          subject: `New Portfolio Message from ${formData.name}`,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setModal({ type: 'success', message: 'Thank you! Your message has been sent. I\'ll get back to you soon!' });
        setFormData({ name: '', email: '', message: '' });
      } else {
        throw new Error('Failed');
      }
    } catch {
      setModal({ type: 'error', message: 'Something went wrong. Please email me directly at jastinlim2304@gmail.com' });
    } finally {
      setLoading(false);
    }
  };

  const lanyardFallback = (
    <div className="flex h-full w-full items-center justify-center">
      <img
        src={myPhoto}
        alt=""
        className="block w-[62%] max-w-[260px] border-[3px] border-white object-cover shadow-[6px_6px_0_#FF3300] [aspect-ratio:3/4]"
      />
    </div>
  );

  return (
    <section
      aria-labelledby="contact-title"
      className="bg-black px-5 py-24 text-white md:px-10 md:py-32"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <ResultModal type={modal?.type} message={modal?.message} onClose={() => setModal(null)} />

      <div className="mx-auto max-w-[1200px]">
        <p className="m-0 mb-6 text-[11px] font-bold uppercase tracking-[0.15em] text-white">/ Contact</p>
        <h2
          id="contact-title"
          className="m-0 mb-16 text-[clamp(64px,11vw,168px)] font-black leading-[0.86] tracking-[-0.05em] text-white"
        >
          Let&apos;s build <span className="text-[#FF3300]">something.</span>
        </h2>

        <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_500px]">
          <div>
            <p className="m-0 mb-10 max-w-[460px] text-[16px] leading-relaxed text-[#888]">
              Open to internship opportunities, collaborations, or just a conversation about design and code.
            </p>

            <ul className="m-0 mb-14 grid list-none gap-4 p-0 sm:grid-cols-2">
              {contactItems.map(({ label, value, link, ...item }) => {
                const Icon = item.Icon;
                return (
                  <li key={label}>
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 border-[3px] border-white bg-[#111] p-4 text-white no-underline shadow-[5px_5px_0_#FF3300] transition-[transform,box-shadow] duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[2px_2px_0_#FF3300] motion-reduce:transition-none"
                    >
                      <Icon size={22} className="shrink-0 text-[#FF3300]" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#888]">{label}</span>
                        <span className="block truncate text-[14px] font-bold">{value}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>

            <form onSubmit={sendEmail} className="border-[3px] border-white bg-[#0a0a0a] p-6 shadow-[8px_8px_0_#FF3300] md:p-10">
              <p className="m-0 mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-white">/ Send a message</p>
              <h3 className="m-0 mb-8 text-[clamp(24px,3vw,32px)] font-black tracking-[-0.03em]">Start a conversation.</h3>

              <div className="mb-4 grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={fieldLabel}>Full name *</span>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required disabled={loading} placeholder="Your name" autoComplete="name" className={field} />
                </label>
                <label>
                  <span className={fieldLabel}>Email address *</span>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required disabled={loading} placeholder="your@email.com" autoComplete="email" className={field} />
                </label>
              </div>
              <label className="mb-6 block">
                <span className={fieldLabel}>Message *</span>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  rows={5}
                  placeholder="Describe your project or just say hi..."
                  className={`${field} min-h-[120px] resize-y`}
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex cursor-pointer items-center gap-2 border-[3px] border-black bg-[#FF3300] px-8 py-4 text-[13px] font-bold uppercase tracking-[0.06em] text-black shadow-[5px_5px_0_#fff] transition-[transform,box-shadow] duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[2px_2px_0_#fff] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                {loading ? (
                  <>
                    <span aria-hidden="true" className="nb-circle inline-block h-[14px] w-[14px] animate-spin border-2 border-black border-t-transparent motion-reduce:animate-none" />
                    Sending...
                  </>
                ) : (
                  <>
                    <IoSendOutline size={14} aria-hidden="true" />
                    Send message
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative h-[520px] w-full max-w-[500px] lg:h-[650px]">
              {reduced ? (
                lanyardFallback
              ) : (
                <WhenNear fallback={lanyardFallback}>
                  <Lanyard
                    name="Jastin Lim"
                    role="CS Student | Web Developer"
                    location="Tangerang, Indonesia"
                    status="Student"
                    focus="Full-Stack Dev"
                    photo={myPhoto}
                    isDark={true}
                    cardBg="bg-gray-800"
                    textColor="text-white"
                    textMuted="text-gray-400"
                    neumorph="shadow-[8px_8px_16px_#0a0a0a,-8px_-8px_16px_#2a2a2a]"
                    neumorphInset="shadow-[inset_8px_8px_16px_#0a0a0a,inset_-8px_-8px_16px_#2a2a2a]"
                    position={[0, 0, 20]}
                    fov={22}
                  />
                </WhenNear>
              )}
            </div>
            {!reduced && (
              <p className="m-0 mt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-[#888]">/ drag to interact</p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        input:-webkit-autofill, textarea:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #111 inset !important;
          -webkit-text-fill-color: #fff !important;
        }
      `}</style>
    </section>
  );
}

export default Contact;
