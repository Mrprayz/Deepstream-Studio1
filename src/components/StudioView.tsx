import React, { useRef, useEffect, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { api } from '../api/client'
import { StudioControls } from './StudioControls'
import { StreamOutput } from './StreamOutput'
import { LatencyGauge } from './LatencyGauge'

export const StudioView: React.FC = () => {
  const {
    stream,
    showStreamOutput,
    setShowStreamOutput,
    selectedCharacterImage,
    selectedVoiceFile,
    selectedAccent,
  } = useAppStore()

  const [isInitializing, setIsInitializing] = useState(false)
  const cameraPreviewRef = useRef<HTMLCanvasElement>(null)
  const outputPreviewRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const initializeStudio = async () => {
      setIsInitializing(true)
      try {
        // Check system health
        const health = await api.health()
        console.log('System health:', health.data)
      } catch (error) {
        console.error('Initialization error:', error)
      } finally {
        setIsInitializing(false)
      }
    }

    initializeStudio()
  }, [])

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 flex flex-col">
      {/* Header */}
      <div className="border-b border-blue-500/20 px-6 py-4 bg-slate-900/50 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">Real-time Deepfake Studio</h1>
            <p className="text-xs text-gray-400 mt-1">
              {stream.isStreaming ? '🔴 LIVE' : '⚪ READY'} • Session: {stream.sessionId?.slice(0, 8) || 'None'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <LatencyGauge latency={stream.latencyMs} />
            <div className="text-right text-xs">
              <p className="text-gray-400">GPU: {stream.gpuUsage}%</p>
              <p className="text-gray-400">CPU: {stream.cpuUsage}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left: Camera & Output Preview */}
        <div className="flex-1 border-r border-blue-500/20 p-6 space-y-4">
          {/* Input Camera Preview */}
          <div className="rounded-lg overflow-hidden bg-slate-900 border border-blue-500/30 aspect-video">
            <canvas
              ref={cameraPreviewRef}
              className="w-full h-full bg-slate-950"
            />
            <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs text-gray-300">
              Input Preview
            </div>
          </div>

          {/* Output Preview */}
          <div className="rounded-lg overflow-hidden bg-slate-900 border border-green-500/30 aspect-video">
            <canvas
              ref={outputPreviewRef}
              className="w-full h-full bg-slate-950"
            />
            <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs text-gray-300">
              Output Preview
            </div>
          </div>

          {/* Stream Output Button */}
          <button
            onClick={() => setShowStreamOutput(!showStreamOutput)}
            className={`w-full py-3 rounded-lg font-semibold transition-colors ${
              showStreamOutput
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {showStreamOutput ? '✕ Close Stream Output' : '▪ Open Stream Output Window'}
          </button>

          {/* Microphone Level Meter */}
          <div className="bg-slate-800/50 rounded-lg p-4 border border-blue-500/20">
            <p className="text-xs text-gray-400 mb-2">Microphone Level</p>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-500 to-yellow-500 h-full"
                style={{ width: '45%', transition: 'width 0.1s linear' }}
              />
            </div>
          </div>
        </div>

        {/* Right: Control Panel */}
        <div className="w-96 border-l border-blue-500/20 overflow-y-auto bg-slate-900/30">
          <StudioControls
            isInitializing={isInitializing}
            characterImageSet={!!selectedCharacterImage}
            voiceFileSet={!!selectedVoiceFile}
            selectedAccent={selectedAccent}
          />
        </div>
      </div>

      {/* Stream Output Window */}
      {showStreamOutput && <StreamOutput />}
    </div>
  )
}