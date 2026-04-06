import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { api } from '../api/client'

interface StudioControlsProps {
  isInitializing: boolean
  characterImageSet: boolean
  voiceFileSet: boolean
  selectedAccent: string
}

export const StudioControls: React.FC<StudioControlsProps> = ({
  isInitializing,
  characterImageSet,
  voiceFileSet,
  selectedAccent,
}) => {
  const {
    stream,
    setStreaming,
    setCharacterImage,
    setVoiceFile,
    setAccent,
    setPrompt,
    currentPrompt,
    outputSettings,
    updateOutputSettings,
  } = useAppStore()

  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([])
  const [accents, setAccents] = useState<string[]>([])

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [sugg, acc] = await Promise.all([
          api.getPromptSuggestions(),
          api.getAccents(),
        ])
        setPromptSuggestions(sugg.data.suggestions)
        setAccents(acc.data.presets)
      } catch (error) {
        console.error('Error loading suggestions:', error)
      }
    }
    loadData()
  }, [])

  const handleStartStream = async () => {
    try {
      const response = await api.startSession()
      stream.sessionId && setStreaming(true)
    } catch (error) {
      console.error('Stream start error:', error)
    }
  }

  const handleStopStream = async () => {
    if (stream.sessionId) {
      try {
        await api.endSession(stream.sessionId)
        setStreaming(false)
      } catch (error) {
        console.error('Stream stop error:', error)
      }
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Start/Stop Streaming */}
      <div className="space-y-2">
        <button
          onClick={stream.isStreaming ? handleStopStream : handleStartStream}
          disabled={isInitializing}
          className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
            stream.isStreaming
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/50'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/50'
          }`}
        >
          {isInitializing ? '⏳ Initializing...' : stream.isStreaming ? '⏹ Stop Stream' : '▶ Start Stream'}
        </button>
        <p className="text-xs text-gray-400 text-center">
          {stream.isStreaming ? '🔴 STREAMING' : '⚪ Ready to stream'}
        </p>
      </div>

      <hr className="border-blue-500/20" />

      {/* Character Image Upload */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Character Reference Image
        </label>
        <input
          type="file"
          accept="image/png,image/jpeg"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setCharacterImage(e.target.files[0])
            }
          }}
          className="w-full px-3 py-2 bg-slate-800 border border-blue-500/30 rounded text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
        />
        {characterImageSet && <p className="text-xs text-green-400 mt-1">✓ Image loaded</p>}
      </div>

      {/* Voice Reference Upload */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Voice Reference Audio
        </label>
        <input
          type="file"
          accept="audio/wav,audio/mp3"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setVoiceFile(e.target.files[0])
            }
          }}
          className="w-full px-3 py-2 bg-slate-800 border border-blue-500/30 rounded text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
        />
        {voiceFileSet && <p className="text-xs text-green-400 mt-1">✓ Audio loaded</p>}
      </div>

      {/* Accent Preset */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Voice Accent
        </label>
        <select
          value={selectedAccent}
          onChange={(e) => setAccent(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800 border border-blue-500/30 rounded text-sm text-gray-300 focus:outline-none focus:border-blue-500"
        >
          {accents.map((accent) => (
            <option key={accent} value={accent}>
              {accent.charAt(0).toUpperCase() + accent.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <hr className="border-blue-500/20" />

      {/* Aspect Ratio */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Output Aspect Ratio
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['16:9', '9:16', '1:1', '4:5'] as const).map((ratio) => (
            <button
              key={ratio}
              onClick={() => updateOutputSettings({ aspectRatio: ratio })}
              className={`py-2 rounded text-sm font-semibold transition-colors ${
                outputSettings.aspectRatio === ratio
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Resolution */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Output Resolution
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['720p', '1080p'].map((res) => (
            <button
              key={res}
              onClick={() => updateOutputSettings({ resolution: res as any })}
              className={`py-2 rounded text-sm font-semibold transition-colors ${
                outputSettings.resolution === res
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
              }`}
            >
              {res}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Editor */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Transformation Prompt
        </label>
        <textarea
          value={currentPrompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800 border border-blue-500/30 rounded text-sm text-gray-300 focus:outline-none focus:border-blue-500 resize-none h-20"
          placeholder="e.g., Add sunglasses, Change hair color..."
        />
        <div className="grid grid-cols-2 gap-1 mt-2">
          {promptSuggestions.slice(0, 4).map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setPrompt(suggestion)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-blue-300 py-1 px-2 rounded transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <hr className="border-blue-500/20" />

      {/* Additional Options */}
      <div className="space-y-2">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={outputSettings.watermarkEnabled}
            onChange={(e) => updateOutputSettings({ watermarkEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-gray-400 text-blue-600"
          />
          <span className="text-sm text-gray-300">AI-Generated Watermark</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={outputSettings.cleanMode}
            onChange={(e) => updateOutputSettings({ cleanMode: e.target.checked })}
            className="w-4 h-4 rounded border-gray-400 text-blue-600"
          />
          <span className="text-sm text-gray-300">Clean Output Mode</span>
        </label>
      </div>

      {/* Report Misuse */}
      <button className="w-full text-xs text-red-400 hover:text-red-300 py-2 border border-red-500/30 rounded transition-colors">
        🚨 Report Misuse
      </button>
    </div>
  )
}