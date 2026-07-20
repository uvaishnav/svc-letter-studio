import { usePDF } from '@react-pdf/renderer'
import { useState } from 'react'
import type { Screen } from '../App'
import type { SessionState } from '../store/sessionStore'
import LetterheadDocument from '../components/pdf/LetterheadDocument'
import { createEmptyDraft } from '../store/sessionStore'

// ── Helpers ────────────────────────────────────────────────────────────────

/** True when the browser supports Web Share API with file sharing (iOS Safari 15.1+) */
function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || !navigator.share) return false
  if (!navigator.canShare) return false
  try {
    return navigator.canShare({ files: [new File([''], 'test.pdf', { type: 'application/pdf' })] })
  } catch {
    return false
  }
}

async function shareOrDownload(url: string, filename: string) {
  if (canShareFiles()) {
    try {
      const res  = await fetch(url)
      const blob = await res.blob()
      const file = new File([blob], filename, { type: 'application/pdf' })
      await navigator.share({ files: [file], title: filename })
      return
    } catch (err) {
      // User cancelled or share failed — fall through to direct download
      if ((err as DOMException).name === 'AbortError') return
    }
  }
  // Fallback: anchor download
  const a    = document.createElement('a')
  a.href     = url
  a.download = filename
  a.click()
}

async function printPDF(url: string, filename: string) {
  // On iOS: share sheet includes Print — reuse shareOrDownload
  if (canShareFiles()) {
    await shareOrDownload(url, filename)
    return
  }
  // Desktop: open blob URL in hidden iframe and call print()
  const iframe = document.createElement('iframe')
  iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0'
  iframe.src            = url
  document.body.appendChild(iframe)
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } finally {
      setTimeout(() => document.body.removeChild(iframe), 60_000)
    }
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────

function ProviderBadge({ provider }: { provider: SessionState['aiProvider'] }) {
  if (!provider) return null
  const isGemini = provider === 'gemini'
  return (
    <div
      className="px-3 py-1 rounded-full text-xs font-montserrat font-medium"
      style={{
        background: isGemini ? 'rgba(66,133,244,0.12)' : 'rgba(249,115,22,0.12)',
        color:      isGemini ? '#4285F4'               : '#F97316',
        border:     `1px solid ${isGemini ? 'rgba(66,133,244,0.3)' : 'rgba(249,115,22,0.3)'}`,
      }}
    >
      {isGemini ? 'Gemini 3.5 Flash' : 'Groq · Llama 3.3'}
    </div>
  )
}

// ── Main Screen ────────────────────────────────────────────────────────────

interface Props {
  navigate: (s: Screen) => void
  state:    SessionState
}

export default function PreviewScreen({ navigate, state }: Props) {
  const draft = state.draft ?? createEmptyDraft()
  const [sharing, setSharing]  = useState(false)
  const [printing, setPrinting] = useState(false)

  const [instance] = usePDF({
    document: <LetterheadDocument draft={draft} />,
  })

  const docType  = draft.envelope.documentType?.replace(/_/g, '-') ?? 'document'
  const dateStr  = new Date().toISOString().slice(0, 10)
  const filename = `SVC-${docType}-${dateStr}.pdf`

  const ready = !!instance.url && !instance.error && !instance.loading

  async function handleShare() {
    if (!instance.url) return
    setSharing(true)
    try { await shareOrDownload(instance.url, filename) }
    finally { setSharing(false) }
  }

  async function handlePrint() {
    if (!instance.url) return
    setPrinting(true)
    try { await printPDF(instance.url, filename) }
    finally { setPrinting(false) }
  }

  const backTarget: Screen = state.draft ? 'draft' : 'intake'
  const isIOS = canShareFiles()

  return (
    <div
      className="flex flex-col"
      style={{ background: '#1C1C1E', paddingBottom: '24px' }}
    >
      {/* ── Top bar — sticky within the outer scroll container ── */}
      <div
        className="flex items-center gap-2 px-4"
        style={{
          paddingTop: '48px',
          paddingBottom: '12px',
          background: '#1C1C1E',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        {/* Edit toggle — left */}
        <button
          onClick={() => navigate(backTarget)}
          style={{
            background: 'rgba(200,169,106,0.15)',
            color:      '#C8A96A',
            border:     '1.5px solid rgba(200,169,106,0.4)',
            flexShrink: 0,
            padding: '8px 12px',
            borderRadius: '12px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            touchAction: 'manipulation',
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          ✏️ Edit
        </button>

        {/* Badge — centre */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <ProviderBadge provider={state.aiProvider} />
        </div>

        {/* Print icon button */}
        <button
          onClick={handlePrint}
          disabled={!ready || printing}
          title="Print"
          style={{
            background: ready ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
            color:      ready ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.3)',
            border:     '1.5px solid rgba(255,255,255,0.12)',
            flexShrink: 0,
            padding: '8px 12px',
            borderRadius: '12px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 13,
            fontWeight: 700,
            cursor: ready ? 'pointer' : 'default',
            touchAction: 'manipulation',
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {printing ? '…' : '🖨️'}
        </button>

        {/* Share / Download — rightmost */}
        <button
          onClick={handleShare}
          disabled={!ready || sharing}
          style={{
            background: ready ? 'var(--color-gold)' : 'rgba(200,169,106,0.3)',
            color:      '#fff',
            flexShrink: 0,
            padding: '8px 14px',
            borderRadius: '12px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 13,
            fontWeight: 700,
            border: 'none',
            cursor: ready ? 'pointer' : 'default',
            touchAction: 'manipulation',
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {sharing
            ? '…'
            : instance.loading
              ? 'Building…'
              : isIOS ? '⬆ Share' : '⬇ Download'}
        </button>
      </div>

      {/* ── PDF Preview area ── */}
      <div style={{ padding: '0 12px' }}>
        {instance.loading && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            height: 256, gap: 16,
          }}>
            <div
              style={{
                width: 40, height: 40, borderRadius: '50%',
                border: '2px solid var(--color-gold)',
                borderTopColor: 'transparent',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>
              Rendering PDF…
            </p>
          </div>
        )}

        {instance.error && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            height: 256, gap: 12, textAlign: 'center',
            padding: '0 24px',
          }}>
            <span style={{ fontSize: 24 }}>⚠️</span>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>
              PDF rendering failed
            </p>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
              {String(instance.error)}
            </p>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
              Make sure font files exist in public/fonts/. See docs/FONTS.md for instructions.
            </p>
          </div>
        )}

        {instance.url && !instance.error && (
          <iframe
            src={instance.url}
            title="Letter Preview"
            style={{
              width:        '100%',
              height:       '1684px',
              border:       'none',
              borderRadius: '12px',
              background:   '#fff',
              display:      'block',
            }}
          />
        )}

        {instance.url && !instance.error && (
          <p
            style={{
              textAlign: 'center',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 12,
              marginTop: 12,
              color: 'rgba(255,255,255,0.3)',
            }}
          >
            {isIOS
              ? 'Tap Share to AirDrop, save to Files, or print.'
              : 'Use Download to save, or Print to send to your printer.'}
          </p>
        )}
      </div>
    </div>
  )
}
