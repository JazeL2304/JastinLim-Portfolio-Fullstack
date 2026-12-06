import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './canvas-fix.css'
import { ScrollTrigger } from './lib/motion'

// A refresh always starts at the top of the page: no browser scroll restoration (ScrollTrigger sets
// history.scrollRestoration to manual), no jump to a #section left in the URL.
ScrollTrigger.clearScrollMemory('manual')
if (window.location.hash) {
  window.history.replaceState(null, '', window.location.pathname + window.location.search)
}
window.scrollTo(0, 0)
window.addEventListener('beforeunload', () => window.scrollTo(0, 0))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
