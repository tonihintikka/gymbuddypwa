import { useState, useEffect } from 'react'
import './App.css'

// Import hooks and components
import { useWorkout, WorkoutScreen, WorkoutProvider } from './features/workout'
import { useHistory, HistoryScreen } from './features/history'
import { ProgressScreen } from './features/progress'
import { normalizeTab, Tab } from './tabs'

// Import PWA components
import { PWAInstallPrompt } from './components/PWAInstallPrompt'
import { PWAUpdateNotification } from './components/PWAUpdateNotification'
import { OfflineIndicator } from './components/OfflineIndicator'

// Import CSS for features
import './features/exercise/components/Exercise.css'
import './features/program/components/Program.css'
import './features/workout/components/Workout.css'
import './features/history/components/History.css'

// Import database initialization
import { holdUpdates, releaseUpdates } from './pwaUpdate'
import { initDatabase } from './services/db'
import { ensurePersistentStorage } from './features/backup/persistentStorage'

function App() {
  const [initialized, setInitialized] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    let saved: string | null = null
    try {
      saved = typeof window !== 'undefined' ? window.localStorage.getItem('activeTab') : null
    } catch (_) {}
    // Exercises and Programs are no longer tabs. Anything unknown opens Workout.
    return normalizeTab(saved)
  })
  const workout = useWorkout()
  const { restoreActiveWorkout } = workout
  const hasActiveWorkout = workout.currentWorkout !== null

  // Initialize the database on mount
  useEffect(() => {
    const init = async () => {
      try {
        await initDatabase()
        // An unfinished workout wins over the tab saved in localStorage.
        if (await restoreActiveWorkout()) setActiveTab('workout')
        setInitialized(true)
        ensurePersistentStorage().catch(() => {})
      } catch (error) {
        console.error('Failed to initialize database:', error)
      }
    }

    init()
  }, [restoreActiveWorkout])

  // A service worker update reloads the page. Hold it while a workout is active.
  useEffect(() => {
    if (!hasActiveWorkout) return
    holdUpdates('active-workout')
    return () => releaseUpdates('active-workout')
  }, [hasActiveWorkout])

  // Persist last active tab
  useEffect(() => {
    try {
      window.localStorage.setItem('activeTab', activeTab)
      // Optional hash sync for simple deep links
      window.location.hash = `#${activeTab}`
    } catch (_) {}
  }, [activeTab])

  // Render loading state while initializing
  if (!initialized) {
    return (
      <div className="app-container">
        <h1>GymTrack PWA</h1>
        <p>Initializing application...</p>
      </div>
    )
  }

  const training = activeTab === 'workout' && hasActiveWorkout
  const finnish = training && navigator.language.startsWith('fi')
  return (
    <WorkoutProvider value={workout}>
      <div className="app-container">
        {!training && <OfflineIndicator />}
        <PWAUpdateNotification />
        <PWAInstallPrompt />

        {!training && <header className="app-header" role="banner">
          <h1>
            <img src="/icons/icon.svg" alt="GymTrack" className="app-logo" />
            GymTrack
          </h1>
          <div className="header-actions">
            {/* Add any header actions here if needed */}
          </div>
        </header>}

        <main className={training ? 'app-content training' : 'app-content'} role="main">
          {training && <OfflineIndicator />}
          {activeTab === 'workout' && (
            <WorkoutScreen />
          )}

          {activeTab === 'history' && (
            <HistoryScreen />
          )}

          {activeTab === 'progress' && (
            <ProgressScreen />
          )}
        </main>

        <nav className="app-nav" role="navigation" aria-label={finnish ? 'Päänavigointi' : 'Bottom navigation'}>
          <button
            className={activeTab === 'workout' ? 'active' : ''}
            onClick={() => setActiveTab('workout')}
            aria-current={activeTab === 'workout' ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden>
              <img src="/icons/nav-workout.svg" alt="" />
            </span>
            <span className="nav-label">{finnish ? 'Treeni' : 'Workout'}</span>
          </button>
          <button
            className={activeTab === 'history' ? 'active' : ''}
            onClick={() => setActiveTab('history')}
            aria-current={activeTab === 'history' ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden>
              <img src="/icons/nav-history.svg" alt="" />
            </span>
            <span className="nav-label">{finnish ? 'Historia' : 'History'}</span>
          </button>
          <button
            className={activeTab === 'progress' ? 'active' : ''}
            onClick={() => setActiveTab('progress')}
            aria-current={activeTab === 'progress' ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden>
              <img src="/icons/nav-progress.svg" alt="" />
            </span>
            <span className="nav-label">{finnish ? 'Edistyminen' : 'Progress'}</span>
          </button>
        </nav>
      </div>
    </WorkoutProvider>
  )
}

export default App
