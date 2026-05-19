import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { waiterAPI } from '../../services/api'
import { MapPin, Users, Clock, ArrowRightLeft } from 'lucide-react'

export default function WaiterTableInfo() {
  const { tableId }           = useParams()
  const [table, setTable]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [transferModal, setTransferModal] = useState(false)
  const [waiterId, setWaiterId]           = useState('')
  const [statusLoading, setStatusLoading] = useState(false)

  const load = () => {
    setLoading(true)
    waiterAPI.getTableInfo(tableId)
      .then((r) => setTable(r.data?.table || r.data))
      .catch(() => setError('Failed to load table info'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { if (tableId) load() }, [tableId])

  const updateStatus = (status) => {
    setStatusLoading(true)
    waiterAPI.updateTableStatus(tableId, status)
      .then(load)
      .catch(() => setError('Failed to update status'))
      .finally(() => setStatusLoading(false))
  }

  const handleTransfer = () => {
    if (!waiterId) return
    waiterAPI.transferTable(tableId, waiterId)
      .then(() => { setTransferModal(false); setWaiterId('') })
      .catch(() => setError('Failed to transfer table'))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div>
      </div>
    )
  }

  if (!table) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-serif font-bold text-luxury-gold">
        Table {table.number || table.table_number} Details
      </h1>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
      )}

      {/* Info Card */}
      <div className="glass-card p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-luxury-gray-300">
            <MapPin className="w-4 h-4 text-luxury-gold" />
            <span className="text-sm capitalize">{table.location || 'indoor'}</span>
          </div>
          <div className="flex items-center gap-2 text-luxury-gray-300">
            <Users className="w-4 h-4 text-luxury-gold" />
            <span className="text-sm">{table.guests || 0} / {table.capacity} guests</span>
          </div>
          <div className="flex items-center gap-2 text-luxury-gray-300">
            <Clock className="w-4 h-4 text-luxury-gold" />
            <span className="text-sm capitalize">{table.status}</span>
          </div>
        </div>

        {/* Current Order */}
        {table.current_order && (
          <div className="border-t border-luxury-gray-700 pt-4">
            <p className="text-sm font-medium text-luxury-gold mb-2">Current Order</p>
            <p className="text-sm text-luxury-gray-300">
              #{table.current_order.id} — {table.current_order.status}
            </p>
            <div className="mt-2 space-y-1">
              {(table.current_order.items || []).map((item, i) => (
                <p key={i} className="text-xs text-luxury-gray-400">
                  {item.quantity}x {item.name || item.menu_item?.name}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Status Actions */}
      <div className="glass-card p-4">
        <p className="text-sm font-medium text-luxury-gray-400 mb-3">Update Status</p>
        <div className="flex flex-wrap gap-2">
          {['available', 'occupied', 'reserved', 'cleaning'].map((s) => (
            <button
              key={s}
              onClick={() => updateStatus(s)}
              disabled={table.status === s || statusLoading}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
                table.status === s
                  ? 'bg-luxury-gold text-luxury-black'
                  : 'border border-luxury-gray-600 text-luxury-gray-300 hover:border-luxury-gold hover:text-luxury-gold'
              } disabled:opacity-50`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Transfer */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-luxury-gray-400">Transfer Table</p>
          <button
            onClick={() => setTransferModal(!transferModal)}
            className="flex items-center gap-2 text-sm text-luxury-gold hover:text-yellow-400 transition"
          >
            <ArrowRightLeft className="w-4 h-4" />
            Transfer
          </button>
        </div>

        {transferModal && (
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              placeholder="Waiter ID"
              value={waiterId}
              onChange={(e) => setWaiterId(e.target.value)}
              className="flex-1 bg-luxury-gray-800 border border-luxury-gray-600 rounded-lg px-3 py-2 text-luxury-white text-sm focus:outline-none focus:border-luxury-gold"
            />
            <button
              onClick={handleTransfer}
              disabled={!waiterId}
              className="px-4 py-2 bg-luxury-gold text-luxury-black rounded-lg text-sm font-medium hover:bg-yellow-400 transition disabled:opacity-50"
            >
              Confirm
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
