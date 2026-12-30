import '@fontsource-variable/onest'
import '@fontsource/instrument-serif/400-italic.css'
import './styles/base.css'
import './styles/chat.css'
import './styles/landing.css'
import './styles/app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { PrefsProvider } from './lib/prefs'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider><App /></PrefsProvider>
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* works without it */ }) })
}
