import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from './motion';

// Background music from public/audio/bg-music.mp3 (kept out of git). Off by default; the choice is saved.
// The file may be missing (e.g. on a deploy): then `available` stays false and no toggle is shown.
// Browsers block autoplay, so a saved "on" only starts the music after the visitor's first click or key.
const SRC = '/audio/bg-music.mp3';
const VOLUME = 0.35;
const STORAGE_KEY = 'bg-music';

function readChoice() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function saveChoice(on) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // storage blocked: the choice just is not remembered
  }
}

export function useBackgroundMusic() {
  const [available, setAvailable] = useState(false);
  const [on, setOn] = useState(readChoice);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const level = useRef({ volume: 0 });
  const onRef = useRef(on);

  // Volume is tweened on a plain object and copied to the element.
  const fadeTo = useCallback((volume, duration, onComplete) => {
    const audio = audioRef.current;
    gsap.killTweensOf(level.current);
    gsap.to(level.current, {
      volume,
      duration,
      ease: 'power1.inOut',
      onUpdate: () => {
        if (audio) audio.volume = level.current.volume;
      },
      onComplete,
    });
  }, []);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !onRef.current) return;
    const played = audio.play();
    const fadeIn = () => {
      setPlaying(true);
      fadeTo(VOLUME, 1);
    };
    // Rejected while autoplay is still blocked: wait for the next interaction, quietly.
    if (played && played.then) played.then(fadeIn).catch(() => {});
    else fadeIn();
  }, [fadeTo]);

  const stop = useCallback(
    (duration = 0.6) => {
      const audio = audioRef.current;
      if (!audio) return;
      setPlaying(false);
      fadeTo(0, duration, () => audio.pause());
    },
    [fadeTo],
  );

  // Create the element and find out whether the file is there.
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;
    const onReady = () => setAvailable(true);
    const onError = () => setAvailable(false);
    audio.addEventListener('loadedmetadata', onReady);
    audio.addEventListener('error', onError);
    audio.src = SRC;
    audioRef.current = audio;
    const fade = level.current;
    return () => {
      gsap.killTweensOf(fade);
      audio.removeEventListener('loadedmetadata', onReady);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, []);

  // A saved "on" starts with the first click or key press (after a toggle click, which handles itself).
  useEffect(() => {
    if (!available) return undefined;
    const audio = audioRef.current;
    const onFirst = () => {
      if (onRef.current && audio.paused) start();
    };
    window.addEventListener('click', onFirst);
    window.addEventListener('keydown', onFirst);
    return () => {
      window.removeEventListener('click', onFirst);
      window.removeEventListener('keydown', onFirst);
    };
  }, [available, start]);

  // Pause while the tab is hidden; carry on when it comes back if the sound is on.
  useEffect(() => {
    if (!available) return undefined;
    const audio = audioRef.current;
    const onVisibility = () => {
      if (document.hidden) {
        gsap.killTweensOf(level.current);
        audio.pause();
        setPlaying(false);
      } else if (onRef.current) {
        level.current.volume = 0;
        audio.volume = 0;
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [available, start]);

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    setOn(next);
    saveChoice(next);
    if (next) start();
    else stop();
  }, [start, stop]);

  return { available, on, playing, toggle };
}
