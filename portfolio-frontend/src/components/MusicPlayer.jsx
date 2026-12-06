import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IoClose, IoPause, IoPlay } from 'react-icons/io5';
import { gsap } from '../lib/motion';
import { useMusic } from '../lib/musicContext';

// Floating pill player, shown while SOUND is ON. Slides up (and scales 0.9 → 1) when it appears and
// goes back down when the sound is switched off. Hidden for a moment while a modal is open
// (html.modal-open, set by ModalShell).
const focusRing = 'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FF3300]';

const clock = (s) => {
  const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

// Cover art as a record: grooves, a small hole, turning while the song plays and slowing to a stop on pause.
function Disc({ cover, playing }) {
  const discRef = useRef(null);
  const spinRef = useRef(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const spin = gsap.to(discRef.current, { rotation: 360, duration: 4, ease: 'none', repeat: -1 });
    spin.timeScale(0).pause();
    spinRef.current = spin;
    return () => spin.kill();
  }, []);

  useEffect(() => {
    const spin = spinRef.current;
    if (!spin) return;
    gsap.killTweensOf(spin);
    if (playing) {
      spin.play();
      gsap.to(spin, { timeScale: 1, duration: 0.6, ease: 'power2.out' });
    } else {
      gsap.to(spin, { timeScale: 0, duration: 1.4, ease: 'power2.out', onComplete: () => spin.pause() });
    }
  }, [playing]);

  return (
    <span ref={discRef} className="relative block h-[52px] w-[52px] shrink-0 nb-circle overflow-hidden border-2 border-white bg-[#111]">
      {cover && !broken && (
        <img src={cover} alt="" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <svg viewBox="0 0 52 52" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {[22, 18, 14, 10].map((r) => (
          <circle key={r} cx="26" cy="26" r={r} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
        ))}
        <circle cx="26" cy="26" r="4.5" fill="#000" stroke="#fff" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

// Title that runs slowly sideways when it is wider than its box.
function Marquee({ text }) {
  const boxRef = useRef(null);
  const runRef = useRef(null);
  const [overflow, setOverflow] = useState(false);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = () => {
      const first = runRef.current?.firstElementChild;
      if (first) setOverflow(first.scrollWidth > box.clientWidth + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [text]);

  useEffect(() => {
    const run = runRef.current;
    if (!overflow || !run) return undefined;
    const width = run.firstElementChild.offsetWidth + 32;
    const tween = gsap.fromTo(run, { x: 0 }, { x: -width, duration: width / 28, ease: 'none', repeat: -1 });
    return () => {
      tween.kill();
      gsap.set(run, { x: 0 });
    };
  }, [overflow, text]);

  return (
    <span
      ref={boxRef}
      className="block overflow-hidden whitespace-nowrap"
      style={overflow ? { maskImage: 'linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 16px), transparent)' } : undefined}
    >
      <span ref={runRef} className="inline-flex gap-8">
        <span>{text}</span>
        {overflow && <span aria-hidden="true">{text}</span>}
      </span>
    </span>
  );
}

function MusicPlayer() {
  const music = useMusic();
  const rootRef = useRef(null);
  const visible = Boolean(music?.available && music.on);
  const first = useRef(true);

  // Slide up and scale in / back down and out.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    gsap.set(el, { xPercent: -50 });
    if (first.current) {
      first.current = false;
      gsap.set(el, visible ? { y: 0, scale: 1, autoAlpha: 1 } : { y: 140, scale: 0.9, autoAlpha: 0 });
      return undefined;
    }
    const tween = visible
      ? gsap.fromTo(el, { y: 140, scale: 0.9, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)', overwrite: true })
      : gsap.to(el, { y: 140, scale: 0.9, autoAlpha: 0, duration: 0.4, ease: 'back.in(1.4)', overwrite: true });
    return () => tween.kill();
  }, [visible, music?.available]);

  if (!music?.available || !music.track) return null;
  const { track, playing, time } = music;
  const progress = time.duration ? Math.min(time.current / time.duration, 1) : 0;

  const seekAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    music.seek(((e.clientX - r.left) / r.width) * time.duration);
  };
  const seekKey = (e) => {
    const step = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0;
    if (!step) return;
    e.preventDefault();
    music.seek(time.current + step);
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Music player"
      aria-hidden={!visible}
      // React 18 passes inert through as a plain attribute.
      inert={visible ? undefined : ''}
      className="fixed bottom-6 left-1/2 z-[9000] w-[calc(100vw-24px)] max-w-[460px] invisible"
      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
    >
      {/* Separate layer so the modal hiding does not fight the slide animation. */}
      <div className="music-player-layer nb-pill flex h-[72px] items-center gap-3 border-[3px] border-white bg-black py-[10px] pl-[10px] pr-[18px] text-white shadow-[6px_6px_0_#FF3300]">
        <Disc cover={track.cover} playing={playing} />

        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-bold leading-tight">
            <Marquee text={track.title} />
          </div>
          <div className="truncate text-[12px] leading-tight text-[#aaa]">{track.artist}</div>
          <div className="mt-1 flex items-center gap-2">
            <div
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(time.duration)}
              aria-valuenow={Math.round(time.current)}
              aria-valuetext={`${clock(time.current)} of ${clock(time.duration)}`}
              onClick={seekAt}
              onKeyDown={seekKey}
              className={`group flex h-4 flex-1 cursor-pointer items-center ${focusRing}`}
            >
              <span className="relative block h-[4px] w-full overflow-hidden bg-[#333]">
                <span
                  className="absolute inset-y-0 left-0 block w-full origin-left bg-[#FF3300]"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </span>
            </div>
            <span className="shrink-0 text-[10px] tabular-nums text-[#aaa]">
              {clock(time.current)} / {clock(time.duration)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={music.togglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
          className={`nb-press nb-circle flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border-2 border-black bg-[#FF3300] text-black shadow-[2px_2px_0_#fff] transition-[transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${focusRing}`}
        >
          {playing ? <IoPause size={18} aria-hidden="true" /> : <IoPlay size={18} aria-hidden="true" className="translate-x-[1px]" />}
        </button>
        <button
          type="button"
          onClick={() => music.setSound(false)}
          aria-label="Turn sound off and close the player"
          className={`flex h-10 w-10 shrink-0 cursor-pointer nb-circle items-center justify-center bg-transparent text-[#aaa] transition-colors hover:text-white ${focusRing}`}
        >
          <IoClose size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default MusicPlayer;
