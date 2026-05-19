import { useState, useEffect } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { chefAPI } from '../../services/api'

export default function ChefLowStock() {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  const load = () => {
    setLoading(true)
    chefAPI.getLowStock()
      .then((r) => setItems(r.data?.ingredients || r.data || []))
      .catch(() => setError('Failed to load stock alerts'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const getStockLevel = (quantity, minQuantity) => {
    if (!minQuantity) return 'warning'
    const ratio = quantity / minQuantity
    if (ratio <= 0.25) return 'critical'
    if (ratio <= 0.5)  return 'low'
    return 'warning'
  }

  const levelConfig = {
    critical: { label: 'Critical',  color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/30',    bar: 'bg-red-500'    },
    low:      { label: 'Low',       color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', bar: 'bg-orange-500' },
    warning:  { label: 'Warning',   color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', bar: 'bg-yellow-500' },
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2">
            <AlertTriangle className="w-8 h-8" />
            Low Stock Alerts
          </h1>
          <p className="text-luxury-gray-400 mt-1">{items.length} items need attention</p>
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
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <p className="text-luxury-gray-400">All stock levels are OK</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const level  = getStockLevel(item.quantity, item.min_quantity)
            const config = levelConfig[level]
            const pct    = item.min_quantity
              ? Math.min(100, Math.round((item.quantity / item.min_quantity) * 100))
              : 50

            return (
              <div
                key={item.id}
                className={`glass-card p-4 border ${config.border}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-luxury-white">{item.name}</h3>
                    <p className="text-sm text-luxury-gray-400 mt-0.5">
                      {item.quantity} / {item.min_quantity || '?'} {item.unit || ''}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${config.bg} ${config.color}`}>
                    {config.label}
                  </span>
                </div>

                {/* Stock bar */}
                <div className="h-1.5 bg-luxury-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${config.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-luxury-gray-500 mt-1">{pct}% of minimum</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
