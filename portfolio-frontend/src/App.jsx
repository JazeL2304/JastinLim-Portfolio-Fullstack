import { useState, useCallback, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Certificate from './components/Certificate';
import Contact from './components/Contact';
import Footer from './components/Footer';
import MarqueeTicker from './components/MarqueeTicker';
import SectionBlocks from './components/SectionBlocks';
import LoadingAnimation from './components/LoadingAnimation';
import CustomCursor from './components/CustomCursor';
import MusicPlayer from './components/MusicPlayer';
import { useBackgroundMusic } from './lib/useBackgroundMusic';
import { MusicContext } from './lib/musicContext';
import { useSmoothScroll, useReducedMotion, prefersReducedMotion } from './lib/motion';

// The custom cursor only makes sense with a real mouse.
const hasFinePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

function App() {
  const reduced = useReducedMotion();
  const [isExiting, setIsExiting] = useState(false);
  // Reduced motion skips the animated loader entirely.
  const [isFinished, setIsFinished] = useState(prefersReducedMotion);

  useSmoothScroll(isFinished);
  const music = useBackgroundMusic();
  const playerShown = music.available && music.on;

  const handleLoadingComplete = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setIsFinished(true);
    }, 650);
  }, []);

  useEffect(() => {
    if (!isFinished) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFinished]);

  return (
    <MusicContext.Provider value={music}>
    <div style={{ fontFamily: "'Space Grotesk', sans-serif", position: 'relative' }}>
      {hasFinePointer && !reduced && <CustomCursor />}

      {!isFinished && (
        <LoadingAnimation
          isExiting={isExiting}
          onComplete={handleLoadingComplete}
        />
      )}

      <div className={`app-main-content ${isExiting || isFinished ? 'loaded' : 'loading'}`}>
        <Navbar />
        <div id="home">
          <Hero />
        </div>
        <MarqueeTicker />
        <div id="about">
          <About />
        </div>
        <div id="skills">
          <Skills />
        </div>
        <SectionBlocks />
        <div id="projects">
          <Projects />
        </div>
        <div id="certificate">
          <Certificate />
        </div>
        <div id="contact">
          <Contact />
        </div>
        <Footer />
        {/* Room under the footer while the floating player is up, so it never covers the end of the page. */}
        <div aria-hidden="true" className="bg-black" style={{ height: playerShown ? 112 : 0 }} />
      </div>
      <MusicPlayer />
    </div>
    </MusicContext.Provider>
  );
}

export default App;