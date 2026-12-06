import { createContext, useContext } from 'react';

// Shared background-music state (see useBackgroundMusic), provided by App.
export const MusicContext = createContext(null);

export const useMusic = () => useContext(MusicContext);
