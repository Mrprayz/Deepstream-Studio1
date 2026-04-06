import { create } from 'zustand'

export interface StreamState {
  sessionId: string | null
  isStreaming: boolean
  latencyMs: number
  gpuEnabled: boolean
  cpuUsage: number
  gpuUsage: number
  droppedFrames: number
}

export interface OutputSettings {
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5'
  resolution: '720p' | '1080p'
  cleanMode: boolean
  borderlessMode: boolean
  alwaysOnTop: boolean
  backgroundMode: 'blur' | 'solid_color' | 'letterbox'
  backgroundColor: [number, number, number]
  watermarkEnabled: boolean
  watermarkOpacity: number
}

export interface AppState {
  // Stream State
  stream: StreamState
  setSessionId: (id: string | null) => void
  setStreaming: (streaming: boolean) => void
  setLatency: (latency: number) => void
  setGpuStats: (enabled: boolean, usage: number) => void
  setCpuUsage: (usage: number) => void
  setDroppedFrames: (count: number) => void

  // Output Settings
  outputSettings: OutputSettings
  updateOutputSettings: (partial: Partial<OutputSettings>) => void

  // UI State
  showConsentModal: boolean
  setConsentModal: (show: boolean) => void
  showStreamOutput: boolean
  setShowStreamOutput: (show: boolean) => void
  selectedCharacterImage: File | null
  setCharacterImage: (file: File | null) => void
  selectedVoiceFile: File | null
  setVoiceFile: (file: File | null) => void
  selectedAccent: string
  setAccent: (accent: string) => void
  currentPrompt: string
  setPrompt: (prompt: string) => void

  // Consent
  userConsent: boolean
  setUserConsent: (consent: boolean) => void
  ageConfirmed: boolean
  setAgeConfirmed: (confirmed: boolean) => void
}

const initialStreamState: StreamState = {
  sessionId: null,
  isStreaming: false,
  latencyMs: 0,
  gpuEnabled: false,
  cpuUsage: 0,
  gpuUsage: 0,
  droppedFrames: 0,
}

const initialOutputSettings: OutputSettings = {
  aspectRatio: '16:9',
  resolution: '720p',
  cleanMode: false,
  borderlessMode: false,
  alwaysOnTop: false,
  backgroundMode: 'blur',
  backgroundColor: [0, 0, 0],
  watermarkEnabled: true,
  watermarkOpacity: 0.8,
}

export const useAppStore = create<AppState>((set) => ({
  stream: initialStreamState,
  setSessionId: (id) =>
    set((state) => ({
      stream: { ...state.stream, sessionId: id },
    })),
  setStreaming: (streaming) =>
    set((state) => ({
      stream: { ...state.stream, isStreaming: streaming },
    })),
  setLatency: (latency) =>
    set((state) => ({
      stream: { ...state.stream, latencyMs: latency },
    })),
  setGpuStats: (enabled, usage) =>
    set((state) => ({
      stream: { ...state.stream, gpuEnabled: enabled, gpuUsage: usage },
    })),
  setCpuUsage: (usage) =>
    set((state) => ({
      stream: { ...state.stream, cpuUsage: usage },
    })),
  setDroppedFrames: (count) =>
    set((state) => ({
      stream: { ...state.stream, droppedFrames: count },
    })),

  outputSettings: initialOutputSettings,
  updateOutputSettings: (partial) =>
    set((state) => ({
      outputSettings: { ...state.outputSettings, ...partial },
    })),

  showConsentModal: true,
  setConsentModal: (show) => set({ showConsentModal: show }),
  showStreamOutput: false,
  setShowStreamOutput: (show) => set({ showStreamOutput: show }),
  selectedCharacterImage: null,
  setCharacterImage: (file) => set({ selectedCharacterImage: file }),
  selectedVoiceFile: null,
  setVoiceFile: (file) => set({ selectedVoiceFile: file }),
  selectedAccent: 'american',
  setAccent: (accent) => set({ selectedAccent: accent }),
  currentPrompt: 'Default',
  setPrompt: (prompt) => set({ currentPrompt: prompt }),

  userConsent: false,
  setUserConsent: (consent) => set({ userConsent: consent }),
  ageConfirmed: false,
  setAgeConfirmed: (confirmed) => set({ ageConfirmed: confirmed }),
}))