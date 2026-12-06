import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from './motion';

// Background music described by public/audio/track.json ({ title, artist, src, cover }); the folder is
// kept out of git. When the JSON or the song cannot be loaded, `available` stays false and the sound
// button and the player are not shown.
//
// `on` = SOUND ON (the floating player is shown), saved in localStorage. `playing` = the song is playing.
// Off by default. A saved ON shows the player paused after a refresh: the song only starts on the
// visitor's own click (play, or the SOUND button), so the browser never blocks an autoplay.
const TRACK_URL = '/audio/track.json';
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
  const [track, setTrack] = useState(null);
  const [available, setAvailable] = useState(false);
  const [on, setOn] = useState(readChoice);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const audioRef = useRef(null);
  const level = useRef({ volume: 0 });
  const onRef = useRef(on);
  const startedRef = useRef(false); // has the song been started since the page loaded
  const resumeRef = useRef(false); // was playing when the tab was hidden
  const wantRef = useRef(false); // last request: play (true) or pause (false)

  // Load the track description, then the song's metadata.
  useEffect(() => {
    let cancelled = false;
    let audio = null;
    const onMeta = () => {
      if (cancelled) return;
      setAvailable(true);
      setTime({ current: audio.currentTime, duration: audio.duration || 0 });
    };
    const onError = () => setAvailable(false);
    const onTime = () => setTime({ current: audio.currentTime, duration: audio.duration || 0 });

    fetch(TRACK_URL)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((data) => {
        if (cancelled || !data || typeof data.src !== 'string') return;
        setTrack({ title: data.title || '', artist: data.artist || '', src: data.src, cover: data.cover || '' });
        audio = new Audio();
        audio.loop = true;
        audio.preload = 'metadata';
        audio.volume = 0;
        audio.addEventListener('loadedmetadata', onMeta);
        audio.addEventListener('error', onError);
        audio.addEventListener('timeupdate', onTime);
        audio.src = data.src;
        audioRef.current = audio;
      });

    const fade = level.current;
    return () => {
      cancelled = true;
      gsap.killTweensOf(fade);
      if (audio) {
        audio.removeEventListener('loadedmetadata', onMeta);
        audio.removeEventListener('error', onError);
        audio.removeEventListener('timeupdate', onTime);
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      audioRef.current = null;
    };
  }, []);

  // Volume is tweened on a plain object and copied to the element.
  const fadeTo = useCallback((volume, duration, onComplete) => {
    gsap.killTweensOf(level.current);
    gsap.to(level.current, {
      volume,
      duration,
      ease: 'power1.inOut',
      onUpdate: () => {
        if (audioRef.current) audioRef.current.volume = level.current.volume;
      },
      onComplete,
    });
  }, []);

  const play = useCallback(
    (fade = 1) => {
      const audio = audioRef.current;
      if (!audio) return;
      startedRef.current = true;
      wantRef.current = true;
      setPlaying(true);
      const started = audio.play();
      const fadeIn = () => fadeTo(VOLUME, fade);
      if (started && started.then) {
        started.then(fadeIn).catch(() => {
          // Not allowed or interrupted: show it as paused, quietly.
          wantRef.current = false;
          setPlaying(false);
        });
      } else fadeIn();
    },
    [fadeTo],
  );

  const pause = useCallback(
    (fade = 0.3) => {
      const audio = audioRef.current;
      if (!audio) return;
      wantRef.current = false;
      setPlaying(false);
      fadeTo(0, fade, () => audio.pause());
    },
    [fadeTo],
  );

  const setSound = useCallback(
    (next) => {
      onRef.current = next;
      setOn(next);
      saveChoice(next);
      if (next) play(1);
      else pause(0.6);
    },
    [play, pause],
  );

  // SOUND button. After a refresh with a saved ON the player waits paused: the first click starts the
  // song instead of switching the sound off.
  const toggleSound = useCallback(() => {
    if (onRef.current && !startedRef.current) play(1);
    else setSound(!onRef.current);
  }, [play, setSound]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (wantRef.current) pause(0.3);
    else play(0.6);
  }, [play, pause]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = Math.min(Math.max(seconds, 0), audio.duration - 0.1);
    setTime({ current: audio.currentTime, duration: audio.duration });
  }, []);

  // Pause while the tab is hidden; carry on when it is back if it was playing.
  useEffect(() => {
    if (!available) return undefined;
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        resumeRef.current = wantRef.current;
        if (resumeRef.current) {
          gsap.killTweensOf(level.current);
          audio.pause();
          wantRef.current = false;
          setPlaying(false);
        }
      } else if (resumeRef.current && onRef.current) {
        resumeRef.current = false;
        level.current.volume = 0;
        audio.volume = 0;
        play(0.6);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [available, play]);

  return { available, track, on, playing, time, setSound, toggleSound, togglePlay, seek };
}
