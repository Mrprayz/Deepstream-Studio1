import React, { useRef, useEffect, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { api } from '../api/client'

export const StreamOutput: React.FC = () => {
  const { outputSettings, updateOutputSettings, setShowStreamOutput, stream } = useAppStore()
  const [windowOpen, setWindowOpen] = useState(true)
  const windowRef = useRef<Window | null>(null)

  const aspectRatioDims: Record<string, [number, number]> = {
    '16:9': [1920, 1080],
    '9:16': [1080, 1920],
    '1:1': [1080, 1080],
    '4:5': [864, 1080],
  }

  const currentDims = aspectRatioDims[outputSettings.aspectRatio] || [1920, 1080]

  const openBorderlessWindow = () => {
    const width = currentDims[0]
    const height = currentDims[1]
    const left = window.screen.width / 2 - width / 2
    const top = window.screen.height / 2 - height / 2

    const features = [
      `width=${width}`,
      `height=${height}`,
      `left=${left}`,
      `top=${top}`,
      'menubar=no',
      'toolbar=no',
      'location=no',
      'status=no',
      'resizable=yes',
      'scrollbars=no',
    ].join(',')

    windowRef.current = window.open('about:blank', '_blank', features)
    if (windowRef.current) {
      windowRef.current.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Stream Output - Deepfake Studio</title>
            <style>
              * { margin: 0; padding: 0; }
              body { background: #000; width: 100%; height: 100%; }
              canvas { display: block; width: 100%; height: 100%; }
              .overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: rgba(255,255,255,0.3);
                font-size: 18px;
              }
            </style>
          </head>
          <body>
            <canvas id="output"></canvas>
            <div class="overlay">
              <span id="info"></span>
            </div>
            <script>
              const info = document.getElementById('info');
              setInterval(() => {
                info.textContent = 'Clean Output Mode • Click to focus for OBS';
              }, 100);
            </script>
          </body>
        </html>
      `)
    }
  }

  const toggleCleanMode = async () => {
    const newCleanMode = !outputSettings.cleanMode
    updateOutputSettings({ cleanMode: newCleanMode })

    if (stream.sessionId) {
      try {
        await api.setCleanMode(stream.sessionId, newCleanMode)
      } catch (error) {
        console.error('Error setting clean mode:', error)
      }
    }
  }

  const toggleAlwaysOnTop = () => {
    updateOutputSettings({ alwaysOnTop: !outputSettings.alwaysOnTop })
    if (windowRef.current) {
      windowRef.current.focus()
    }
  }

  const copyWindowId = () => {
    const windowId = windowRef.current?.name || 'output-window'
    navigator.clipboard.writeText(windowId)
    alert(`Window ID copied: ${windowId}`)
  }

  useEffect(() => {
    openBorderlessWindow()

    return () => {
      if (windowRef.current && !windowRef.current.closed) {
        windowRef.current.close()
      }
    }
  }, [])

  if (!windowOpen) {
    return null
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-slate-900 border-2 border-green-500 rounded-lg shadow-2xl z-40">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 flex items-center justify-between rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
          <span className="font-semibold text-white">Stream Output</span>
        </div>
        <button
          onClick={() => setWindowOpen(false)}
          className="text-white hover:text-gray-200 text-xl"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Status Info */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-800 rounded p-2">
            <p className="text-gray-400">Resolution</p>
            <p className="text-green-400 font-mono">{outputSettings.resolution}</p>
          </div>
          <div className="bg-slate-800 rounded p-2">
            <p className="text-gray-400">Aspect Ratio</p>
            <p className="text-green-400 font-mono">{outputSettings.aspectRatio}</p>
          </div>
          <div className="bg-slate-800 rounded p-2">
            <p className="text-gray-400">Latency</p>
            <p className="text-green-400 font-mono">{stream.latencyMs}ms</p>
          </div>
          <div className="bg-slate-800 rounded p-2">
            <p className="text-gray-400">Dropped</p>
            <p className="text-green-400 font-mono">{stream.droppedFrames}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-2">
          <button
            onClick={toggleCleanMode}
            className={`w-full py-2 rounded text-sm font-semibold transition-colors ${
              outputSettings.cleanMode
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
            }`}
          >
            {outputSettings.cleanMode ? '✓' : '○'} Clean Mode
          </button>

          <button
            onClick={toggleAlwaysOnTop}
            className={`w-full py-2 rounded text-sm font-semibold transition-colors ${
              outputSettings.alwaysOnTop
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
            }`}
          >
            {outputSettings.alwaysOnTop ? '✓' : '○'} Always on Top
          </button>

          <button
            onClick={copyWindowId}
            className="w-full bg-slate-700 hover:bg-slate-600 text-gray-300 py-2 rounded text-sm font-semibold transition-colors"
          >
            📋 Copy Window ID for OBS
          </button>
        </div>

        {/* OBS Integration */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3 text-xs text-gray-300">
          <p className="font-semibold text-blue-400 mb-2">OBS Integration:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Add → Window Capture or Display Capture</li>
            <li>Select "Stream Output - Deepfake Studio"</li>
            <li>Enable Clean Mode for best results</li>
          </ol>
        </div>
      </div>
    </div>
  )
}