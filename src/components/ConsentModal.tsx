import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { api } from '../api/client'

export const ConsentModal: React.FC = () => {
  const { showConsentModal, setConsentModal, setUserConsent, setAgeConfirmed } =
    useAppStore()
  const [ageChecked, setAgeChecked] = useState(false)
  const [consentChecked, setConsentChecked] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleAgree = async () => {
    if (!ageChecked || !consentChecked) return

    setLoading(true)
    try {
      await api.recordConsent(ageChecked, consentChecked)
      setUserConsent(consentChecked)
      setAgeConfirmed(ageChecked)
      setConsentModal(false)
    } catch (error) {
      console.error('Consent error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!showConsentModal) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-blue-500/30 rounded-xl p-8 max-w-2xl w-full mx-4">
        <h1 className="text-3xl font-bold mb-6 gradient-text">Deepfake Studio</h1>

        <div className="space-y-6 mb-8">
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-yellow-200 font-semibold mb-2">⚠️ AI-Generated Content Warning</p>
            <p className="text-gray-300 text-sm">
              This application uses AI to create deepfake videos and voice conversions. The output
              is AI-generated and should not be used to impersonate, deceive, or commit fraud.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-blue-400">Terms & Conditions</h2>
            <div className="bg-slate-800/50 rounded-lg p-4 h-40 overflow-y-auto text-sm text-gray-300">
              <p className="mb-4">
                By using this service, you agree to the following:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>You will not use this service to create content that impersonates others</li>
                <li>You will not use this for fraud, deception, or illegal purposes</li>
                <li>You will not violate anyone's privacy or rights</li>
                <li>You understand the output is AI-generated and may be inaccurate</li>
                <li>Your media will not be stored after your session ends</li>
                <li>The service is limited to 30 minutes per session on the free tier</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={ageChecked}
                onChange={(e) => setAgeChecked(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-gray-400 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">
                I confirm that I am 18 years or older
              </span>
            </label>

            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-gray-400 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">
                I consent to AI transformation of my likeness and accept the terms above
              </span>
            </label>
          </div>
        </div>

        <button
          onClick={handleAgree}
          disabled={!ageChecked || !consentChecked || loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          {loading ? 'Processing...' : 'I Agree & Continue'}
        </button>

        <p className="text-xs text-gray-500 mt-4 text-center">
          By continuing, you accept our terms of service and privacy policy
        </p>
      </div>
    </div>
  )
}