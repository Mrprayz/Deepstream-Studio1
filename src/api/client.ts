import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
})

export const api = {
  // Health & System
  health: () => client.get('/health'),
  systemInfo: () => client.get('/api/system-info'),
  stats: () => client.get('/api/stats'),

  // Session Management
  startSession: (userId?: string, preset?: string) =>
    client.post('/api/session/start', null, {
      params: { user_id: userId || 'anonymous', preset: preset || 'american' },
    }),
  endSession: (sessionId: string) => client.post(`/api/session/${sessionId}/end`),
  uploadReferenceAudio: (sessionId: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return client.post(`/api/session/${sessionId}/reference-audio`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  // Character & Transformation
  setCharacterImage: (sessionId: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return client.post(`/api/session/${sessionId}/character`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updatePrompt: (sessionId: string, prompt: string) =>
    client.post(`/api/session/${sessionId}/prompt`, { prompt }),

  // Output Settings
  updateOutputSettings: (sessionId: string) =>
    client.post('/api/output/settings', null, { params: { session_id: sessionId } }),
  setAspectRatio: (sessionId: string, ratio: string) =>
    client.post('/api/output/aspect-ratio', null, {
      params: { session_id: sessionId, ratio },
    }),
  setResolution: (sessionId: string, resolution: string) =>
    client.post('/api/output/resolution', null, {
      params: { session_id: sessionId, resolution },
    }),
  setCleanMode: (sessionId: string, enabled: boolean) =>
    client.post('/api/output/clean-mode', null, {
      params: { session_id: sessionId, enabled },
    }),
  setBorderless: (sessionId: string, enabled: boolean) =>
    client.post('/api/output/borderless', null, {
      params: { session_id: sessionId, enabled },
    }),
  setAlwaysOnTop: (sessionId: string, enabled: boolean) =>
    client.post('/api/output/always-on-top', null, {
      params: { session_id: sessionId, enabled },
    }),

  // Utilities
  getAccents: () => client.get('/api/voice-presets'),
  getPromptSuggestions: () => client.get('/api/prompt-suggestions'),
  recordConsent: (ageConfirmed: boolean, consentGiven: boolean) =>
    client.post('/api/consent/agree', {
      age_confirmed: ageConfirmed,
      consent_given: consentGiven,
    }),
  reportMisuse: (reason: string, description: string) =>
    client.post('/api/report-misuse', { reason, description }),
}

export default client