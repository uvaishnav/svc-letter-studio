import { useState } from 'react'
import { useViewportHeight } from './hooks/useViewportHeight'
import BottomNav from './components/ui/BottomNav'
import HomeScreen from './screens/HomeScreen'
import IntakeScreen from './screens/IntakeScreen'
import UploadScreen from './screens/UploadScreen'
import BlankScreen from './screens/BlankScreen'
import DraftScreen from './screens/DraftScreen'
import PreviewScreen from './screens/PreviewScreen'
import SettingsScreen from './screens/SettingsScreen'
import { useSessionStore } from './store/sessionStore'

export type Screen = 'home' | 'intake' | 'upload' | 'blank' | 'draft' | 'preview' | 'settings'

export default function App() {
  // Measure the real iOS PWA viewport height via visualViewport API
  // and push --app-height / --safe-top / --safe-bottom CSS variables.
  useViewportHeight()

  const [screen, setScreen] = useState<Screen>('home')

  const {
    state,
    setDraft,
    setRawInput,
    setPipelineCtx,
    updateBlock,
    updateEnvelope,
  } = useSessionStore()

  const navigate = (s: Screen) => setScreen(s)

  const isPreview = screen === 'preview'
  const isDraft   = screen === 'draft'

  const rootBg  = isPreview ? '#1C1C1E' : '#F5F1E8'
  const hideNav = isPreview || isDraft

  return (
    <div
      style={{
        // Height is NOT set here — the CSS cascade in #root handles the
        // first-paint value (100% → 100dvh → -webkit-fill-available) and
        // useViewportHeight() takes over after mount by setting
        // #root.style.height to the exact visualViewport pixel value.
        // This avoids inline overriding the CSS -webkit-fill-available
        // fallback that's critical for correct iOS PWA sizing.
        background: rootBg,
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 'var(--safe-top, env(safe-area-inset-top, 0px))',
        overflow: 'hidden',
      }}
    >
      {/* Scrollable screen content — flex: 1 fills remaining space.
          NO padding-bottom needed — BottomNav is part of flex flow, not fixed. */}
      <div
        className="scrollable"
        style={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 0,
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {screen === 'home' && (
          <HomeScreen navigate={navigate} />
        )}

        {screen === 'intake' && (
          <IntakeScreen
            navigate={navigate}
            state={state}
            setDraft={setDraft}
            setRawInput={setRawInput}
            setPipelineCtx={setPipelineCtx}
          />
        )}

        {screen === 'upload' && (
          <UploadScreen
            navigate={navigate}
            setDraft={setDraft}
            setRawInput={setRawInput}
            setPipelineCtx={setPipelineCtx}
          />
        )}

        {screen === 'blank' && (
          <BlankScreen navigate={navigate} />
        )}

        {screen === 'draft' && (
          <DraftScreen
            navigate={navigate}
            state={state}
            updateBlock={updateBlock}
            updateEnvelope={updateEnvelope}
          />
        )}

        {screen === 'preview' && (
          <PreviewScreen
            navigate={navigate}
            state={state}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen navigate={navigate} />
        )}
      </div>

      {/* BottomNav: part of flex flow (not fixed), so flex layout positions it at the bottom. */}
      {!hideNav && (
        <BottomNav current={screen} navigate={navigate} />
      )}
    </div>
  )
}
