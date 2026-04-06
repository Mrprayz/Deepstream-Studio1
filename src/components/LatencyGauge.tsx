import React from 'react'

interface LatencyGaugeProps {
  latency: number
}

export const LatencyGauge: React.FC<LatencyGaugeProps> = ({ latency }) => {
  const getStatus = () => {
    if (latency < 500) return { color: 'green', label: 'Excellent', icon: '🟢' }
    if (latency < 1000) return { color: 'yellow', label: 'Good', icon: '🟡' }
    return { color: 'red', label: 'High', icon: '🔴' }
  }

  const status = getStatus()
  const percentage = Math.min((latency / 1200) * 100, 100)

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 border border-blue-500/20 w-48">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-300">Pipeline Latency</span>
        <span className="text-sm font-bold">{status.icon}</span>
      </div>

      <div className="mb-2">
        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              status.color === 'green'
                ? 'bg-green-500'
                : status.color === 'yellow'
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className={`text-${status.color}-400 font-semibold`}>{status.label}</span>
        <span className="text-gray-400 font-mono">{latency}ms</span>
      </div>

      <p className="text-xs text-gray-500 mt-2">Target: &lt;800ms</p>
    </div>
  )
}