import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { markUpdateReady, setUpdateApplier } from './pwaUpdate'

// registerType 'prompt': a new worker waits until updateServiceWorker(true) is called.
// pwaUpdate.ts calls it when no workout is active, so an update never reloads mid-session.
// iOS standalone often will not check for a new worker until the app is foregrounded.
const updateServiceWorker = registerSW({
  immediate: true,
  onNeedRefresh() {
    markUpdateReady()
  },
  onRegisteredSW(_url, registration) {
    if (!registration) return
    const check = () => {
      registration.update().catch(() => {})
    }
    check()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check()
    })
    window.setInterval(check, 60 * 60 * 1000)
  },
})

setUpdateApplier(updateServiceWorker)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
