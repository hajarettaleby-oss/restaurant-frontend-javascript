import { useState, useEffect } from 'react'
import { BarChart2, RefreshCw } from 'lucide-react'
import { chefAPI } from '../../services/api'

// Format time from any format (TIME, TIMESTAMP, string)
function formatTime(val) {
  if (!val) return null
  // If it's HH:MM:SS format
  if (/^\d{2}:\d{2}/.test(val)) return val.slice(0, 5)
  // If it's a timestamp/ISO string
  try {
    const d = new Date(val)
    if (!isNaN(d)) {
      return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    }
  } catch {}
  return val
}

export function ChefWorkload() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  const load = () => {
    setLoading(true)
    chefAPI.getWorkload()
      .then((r) => setData(r.data))
      .catch(() => setError('Failed to load workload stats'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2">
            <BarChart2 className="w-8 h-8" />
            Workload Stats
          </h1>
          <p className="text-luxury-gray-400 mt-1">Your performance overview</p>
        </div>
        <button
          onClick={load}
          className="px-4 py-2 border border-luxury-gray-600 rounded-lg text-luxury-gray-300 hover:text-luxury-gold hover:border-luxury-gold transition text-sm flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
      )}

      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Pending Orders',   value: data.pending   ?? '—', color: 'text-yellow-500', border: 'border-yellow-500' },
            { label: 'Preparing Orders', value: data.preparing ?? '—', color: 'text-blue-500',   border: 'border-blue-500'   },
            { label: 'Ready Orders',     value: data.ready     ?? '—', color: 'text-green-500',  border: 'border-green-500'  },
          ].map((m) => (
            <div key={m.label} className={`glass-card p-5 border-l-4 ${m.border}`}>
              <p className="text-luxury-gray-400 text-sm">{m.label}</p>
              <p className={`text-4xl font-bold mt-2 ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function ChefSchedule() {
  const [schedule, setSchedule] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    chefAPI.getSchedule()
      .then((r) => setSchedule(r.data?.schedule || r.data))
      .catch(() => setError('Failed to load schedule'))
      .finally(() => setLoading(false))
  }, [])

  const days  = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  const shiftStart = formatTime(schedule?.shift_start)
  const shiftEnd   = formatTime(schedule?.shift_end)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2">
          🗓 Shift Schedule
        </h1>
        <p className="text-luxury-gray-400 mt-1">Your weekly schedule</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {days.map((day) => {
          const isToday = day === today
          return (
            <div
              key={day}
              className={`glass-card p-4 border ${isToday ? 'border-luxury-gold/50' : 'border-luxury-gray-700'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isToday && <span className="w-2 h-2 rounded-full bg-luxury-gold inline-block"></span>}
                  <span className={`font-medium ${isToday ? 'text-luxury-gold' : 'text-luxury-white'}`}>{day}</span>
                  {isToday && (
                    <span className="text-xs text-luxury-gold bg-luxury-gold/10 px-2 py-0.5 rounded-full">Today</span>
                  )}
                </div>
                {shiftStart ? (
                  <span className="text-sm text-luxury-gray-300">{shiftStart} — {shiftEnd}</span>
                ) : (
                  <span className="text-sm text-luxury-gray-600">Day off</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {shiftStart && (
        <div className="glass-card p-4 border border-luxury-gold/30">
          <p className="text-sm text-luxury-gray-400 mb-1">Current Shift</p>
          <p className="text-luxury-gold font-medium">{shiftStart} — {shiftEnd}</p>
          <p className="text-xs text-luxury-gray-500 mt-1">
            {schedule?.is_on_shift ? '🟢 Currently on shift' : '🔴 Not on shift'}
          </p>
        </div>
      )}
    </div>
  )
}