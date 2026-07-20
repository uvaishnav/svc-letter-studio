import { useState } from 'react'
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
        // iOS PWA robust height: chain fallbacks so the viewport always fills
        // the screen without overflow. -webkit-fill-available covers older iOS;
        // 100dvh is the modern dynamic viewport height.
        height: '100%',
        height: '-webkit-fill-available',
        height: '100dvh',
        background: rootBg,
        display: 'flex',
        flexDirection: 'column',
        // Safe area top handles status bar — use env() directly, it resolves
        // correctly on modern iOS PWA from the first frame.
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      {/* Scrollable screen content — always flex: 1 to fill remaining space.
          For preview: the iframe sits at 1684px and the outer scroll container
          reaches page 2 naturally. */}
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

      {/* BottomNav sits OUTSIDE the scroll area — pinned to bottom of flex.
          Conditional render so Draft/Preview screens get full vertical space. */}
      {!hideNav && (
        <BottomNav current={screen} navigate={navigate} />
      )}

    </div>
  )
}
