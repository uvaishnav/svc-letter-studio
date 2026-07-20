import { useState, useCallback, useEffect } from 'react'
import { DEFAULT_SIGNATORY, DEFAULT_PDF_SETTINGS } from '../constants/defaults'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface Signatory {
  name: string
  designation: string
}

export interface AppSettings {
  signatory: Signatory
  watermarkEnabled: boolean
  geminiApiKey: string
  groqApiKey: string
  paperSize: 'A4' | 'Letter'
  marginMm: number
}

// ─── Defaults ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'svc-letter-studio-settings'

const DEFAULT_SETTINGS: AppSettings = {
  signatory: { ...DEFAULT_SIGNATORY },
  watermarkEnabled: DEFAULT_PDF_SETTINGS.watermarkEnabled,
  geminiApiKey: '',
  groqApiKey: '',
  paperSize: DEFAULT_PDF_SETTINGS.paperSize,
  marginMm: DEFAULT_PDF_SETTINGS.marginMm,
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function loadFromStorage(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    const parsed = JSON.parse(raw)
    // Merge with defaults so new fields always have a value
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

function saveToStorage(settings: AppSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // localStorage may be full or unavailable — silently ignore
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useSettingsStore() {
  const [settings, setSettings] = useState<AppSettings>(loadFromStorage)

  // Sync to localStorage whenever settings change
  useEffect(() => {
    saveToStorage(settings)
  }, [settings])

  const updateSignatory = useCallback((signatory: Signatory) => {
    setSettings(s => ({ ...s, signatory }))
  }, [])

  const setWatermarkEnabled = useCallback((enabled: boolean) => {
    setSettings(s => ({ ...s, watermarkEnabled: enabled }))
  }, [])

  const setGeminiApiKey = useCallback((key: string) => {
    setSettings(s => ({ ...s, geminiApiKey: key }))
  }, [])

  const setGroqApiKey = useCallback((key: string) => {
    setSettings(s => ({ ...s, groqApiKey: key }))
  }, [])

  const setPaperSize = useCallback((size: 'A4' | 'Letter') => {
    setSettings(s => ({ ...s, paperSize: size }))
  }, [])

  const setMarginMm = useCallback((mm: number) => {
    setSettings(s => ({ ...s, marginMm: mm }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS })
  }, [])

  return {
    settings,
    updateSignatory,
    setWatermarkEnabled,
    setGeminiApiKey,
    setGroqApiKey,
    setPaperSize,
    setMarginMm,
    resetSettings,
  }
}
