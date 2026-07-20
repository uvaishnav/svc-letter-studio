import { useState } from 'react'
import type { Screen } from '../App'
import { useSettingsStore } from '../store/settingsStore'
import { DEFAULT_SIGNATORY } from '../constants/defaults'

interface Props {
  navigate: (s: Screen) => void
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const sectionCard: React.CSSProperties = {
  borderRadius: '16px',
  padding: '16px',
  background: '#FDFAF4',
  border: '1px solid #E8E0D0',
  marginBottom: '12px',
}

const sectionLabel: React.CSSProperties = {
  fontFamily: 'Montserrat, sans-serif',
  fontSize: '11px',
  fontWeight: 700,
  color: '#C8A96A',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  marginBottom: '8px',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '10px',
  border: '1.5px solid #E8E0D0',
  background: '#fff',
  fontFamily: 'Montserrat, sans-serif',
  fontSize: '14px',
  color: '#3B2A1F',
  outline: 'none',
  boxSizing: 'border-box',
}

function Toggle({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        background: enabled ? '#C8A96A' : '#D4CEC7',
        border: 'none',
        cursor: 'pointer',
        padding: '2px',
        transition: 'background 0.2s',
        flexShrink: 0,
        touchAction: 'manipulation',
      }}
    >
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#fff',
          marginLeft: enabled ? '20px' : '0',
          transition: 'margin-left 0.2s cubic-bezier(.4,0,.2,1)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
        }}
      />
    </button>
  )
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function SettingsScreen({ navigate }: Props) {
  const {
    settings,
    updateSignatory,
    setWatermarkEnabled,
    setGeminiApiKey,
    setGroqApiKey,
    setPaperSize,
    setMarginMm,
    resetSettings,
  } = useSettingsStore()

  const [signName, setSignName] = useState(settings.signatory.name)
  const [signDesig, setSignDesig] = useState(settings.signatory.designation)
  const [geminiKey, setGeminiKey] = useState(settings.geminiApiKey)
  const [groqKey, setGroqKey] = useState(settings.groqApiKey)
  const [showKeys, setShowKeys] = useState(false)
  const [savedToast, setSavedToast] = useState<string | null>(null)

  function showToast(msg: string) {
    setSavedToast(msg)
    setTimeout(() => setSavedToast(null), 2000)
  }

  function handleSaveSignatory() {
    updateSignatory({
      name: signName.trim() || settings.signatory.name,
      designation: signDesig.trim() || settings.signatory.designation,
    })
    showToast('Signatory saved')
  }

  function handleSaveGemini() {
    setGeminiApiKey(geminiKey.trim())
    showToast('API key saved')
  }

  function handleSaveGroq() {
    setGroqApiKey(groqKey.trim())
    showToast('API key saved')
  }

  return (
    <div
      className="flex flex-col min-h-full"
      style={{ background: '#F5F1E8', paddingBottom: 24 }}
    >
      {/* ── Header ── */}
      <div style={{ padding: '48px 20px 0' }}>
        <button
          onClick={() => navigate('home')}
          style={{
            color: '#C8A96A', background: 'none', border: 'none',
            cursor: 'pointer', padding: 0,
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '14px', fontWeight: 500, marginBottom: '12px',
            display: 'flex', alignItems: 'center', gap: '4px',
            touchAction: 'manipulation',
          }}
        >
          ← Back
        </button>

        <h1
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 700, fontSize: '24px',
            color: '#3B2A1F', margin: '0 0 4px',
          }}
        >
          Settings
        </h1>
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '14px', color: '#3B2A1F', opacity: 0.6,
            margin: '0 0 20px',
          }}
        >
          Preferences are saved automatically.
        </p>

        {/* Gold divider */}
        <div style={{ height: '1px', background: '#C8A96A', opacity: 0.4, marginBottom: 20 }} />
      </div>

      {/* ── Toast notification ── */}
      {savedToast && (
        <div
          style={{
            position: 'sticky', top: 0, zIndex: 10,
            margin: '0 20px 12px',
            padding: '8px 14px',
            borderRadius: '10px',
            background: '#3B2A1F',
            color: '#F5F1E8',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '13px',
            fontWeight: 600,
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(59,42,31,0.2)',
          }}
        >
          ✓ {savedToast}
        </div>
      )}

      {/* ── Settings content ── */}
      <div style={{ padding: '0 20px' }}>

        {/* 1. Signatory */}
        <div style={sectionCard}>
          <p style={sectionLabel}>Default Signatory</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '11px', fontWeight: 600,
                color: '#8B6E5A', display: 'block', marginBottom: 4,
              }}>
                Name
              </label>
              <input
                type="text"
                value={signName}
                onChange={e => setSignName(e.target.value)}
                style={inputStyle}
                placeholder="UPPALAPATI SUREKHA"
              />
            </div>
            <div>
              <label style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '11px', fontWeight: 600,
                color: '#8B6E5A', display: 'block', marginBottom: 4,
              }}>
                Designation
              </label>
              <input
                type="text"
                value={signDesig}
                onChange={e => setSignDesig(e.target.value)}
                style={inputStyle}
                placeholder="Proprietor"
              />
            </div>
            <button
              onClick={handleSaveSignatory}
              style={{
                alignSelf: 'flex-start',
                padding: '7px 18px',
                borderRadius: '8px',
                border: 'none',
                background: '#3B2A1F',
                color: '#F5F1E8',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
            >
              Save
            </button>
          </div>
        </div>

        {/* 2. PDF Preferences */}
        <div style={sectionCard}>
          <p style={sectionLabel}>PDF Preferences</p>

          {/* Paper size */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '13px', fontWeight: 500, color: '#3B2A1F',
            }}>
              Paper Size
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['A4', 'Letter'] as const).map(size => (
                <button
                  key={size}
                  onClick={() => setPaperSize(size)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: `1.5px solid ${settings.paperSize === size ? '#C8A96A' : '#E8E0D0'}`,
                    background: settings.paperSize === size ? 'rgba(200,169,106,0.12)' : '#fff',
                    color: settings.paperSize === size ? '#3B2A1F' : '#8B6E5A',
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '12px',
                    fontWeight: settings.paperSize === size ? 700 : 500,
                    cursor: 'pointer',
                    touchAction: 'manipulation',
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Margins */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '13px', fontWeight: 500, color: '#3B2A1F',
            }}>
              Margin
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setMarginMm(Math.max(10, settings.marginMm - 5))}
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  border: '1.5px solid #E8E0D0',
                  background: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '16px', color: '#3B2A1F',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  touchAction: 'manipulation',
                }}
              >
                −
              </button>
              <span style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '14px', fontWeight: 700, color: '#3B2A1F',
                minWidth: 36, textAlign: 'center',
              }}>
                {settings.marginMm}mm
              </span>
              <button
                onClick={() => setMarginMm(Math.min(40, settings.marginMm + 5))}
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  border: '1.5px solid #E8E0D0',
                  background: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '16px', color: '#3B2A1F',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  touchAction: 'manipulation',
                }}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* 3. Watermark */}
        <div style={{ ...sectionCard, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ ...sectionLabel, marginBottom: 2 }}>Watermark</p>
            <p style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '13px', color: settings.watermarkEnabled ? '#3B2A1F' : '#A0978B',
              margin: 0,
            }}>
              {settings.watermarkEnabled ? 'DRAFT watermark printed on every page' : 'No watermark'}
            </p>
          </div>
          <Toggle
            enabled={settings.watermarkEnabled}
            onChange={setWatermarkEnabled}
          />
        </div>

        {/* 4. API Keys */}
        <div style={sectionCard}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <p style={{ ...sectionLabel, marginBottom: 0 }}>API Keys</p>
            <button
              onClick={() => setShowKeys(!showKeys)}
              style={{
                background: 'none', border: 'none',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '11px', fontWeight: 700, color: '#C8A96A',
                cursor: 'pointer', textTransform: 'uppercase',
                letterSpacing: '0.04em',
                touchAction: 'manipulation',
              }}
            >
              {showKeys ? 'Hide' : 'Show'}
            </button>
          </div>

          <p style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '11px', color: '#A0978B',
            marginTop: 0, marginBottom: 12, lineHeight: 1.5,
          }}>
            Keys are stored on your device. Gemini is used by default; Groq is the fallback.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Gemini */}
            <div>
              <label style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '11px', fontWeight: 600,
                color: '#8B6E5A', display: 'block', marginBottom: 4,
              }}>
                Gemini API Key
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type={showKeys ? 'text' : 'password'}
                  value={geminiKey}
                  onChange={e => setGeminiKey(e.target.value)}
                  onBlur={handleSaveGemini}
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="AIza..."
                />
                <button
                  onClick={handleSaveGemini}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#C8A96A',
                    color: '#fff',
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '12px', fontWeight: 700,
                    cursor: 'pointer', whiteSpace: 'nowrap',
                    touchAction: 'manipulation',
                  }}
                >
                  Save
                </button>
              </div>
            </div>

            {/* Groq */}
            <div>
              <label style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '11px', fontWeight: 600,
                color: '#8B6E5A', display: 'block', marginBottom: 4,
              }}>
                Groq API Key
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type={showKeys ? 'text' : 'password'}
                  value={groqKey}
                  onChange={e => setGroqKey(e.target.value)}
                  onBlur={handleSaveGroq}
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="gsk_..."
                />
                <button
                  onClick={handleSaveGroq}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#C8A96A',
                    color: '#fff',
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '12px', fontWeight: 700,
                    cursor: 'pointer', whiteSpace: 'nowrap',
                    touchAction: 'manipulation',
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Reset */}
        <div style={{ textAlign: 'center', paddingTop: 8 }}>
          <button
            onClick={() => {
              resetSettings()
              setSignName(DEFAULT_SIGNATORY.name)
              setSignDesig(DEFAULT_SIGNATORY.designation)
              setGeminiKey('')
              setGroqKey('')
              showToast('Settings reset to defaults')
            }}
            style={{
              background: 'none', border: 'none',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px', color: '#C0392B',
              opacity: 0.6, cursor: 'pointer',
              textDecoration: 'underline',
              touchAction: 'manipulation',
            }}
          >
            Reset all settings to defaults
          </button>
        </div>

        <div style={{ height: 32 }} />
      </div>
    </div>
  )
}
