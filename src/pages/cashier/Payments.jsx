import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Banknote, Receipt, CheckCircle, Clock, DollarSign, TrendingUp, RefreshCw } from 'lucide-react'
import { cashierAPI } from '../../services/api'

export default function CashierPayments() {
  const [queue, setQueue]             = useState([])
  const [completed, setCompleted]     = useState([])
  const [revenue, setRevenue]         = useState(null)
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState(null)
  const [processing, setProcessing]   = useState(false)
  const [shiftClosed, setShiftClosed] = useState(false)
  const [error, setError]             = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    Promise.all([
      cashierAPI.getPaymentQueue(),
      cashierAPI.getDailyRevenue(),
    ])
      .then(([queueRes, revenueRes]) => {
        setQueue(queueRes.data?.orders || queueRes.data || [])
        setCompleted(revenueRes.data?.payments || revenueRes.data?.completed || [])
        setRevenue(revenueRes.data)
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const processPayment = (orderId, method) => {
    setProcessing(true)
    cashierAPI.processPayment(orderId, method)
      .then(() => { setSelected(null); load() })
      .catch(() => setError('Failed to process payment'))
      .finally(() => setProcessing(false))
  }

  const handleRefund = (paymentId) => {
    cashierAPI.refund(paymentId)
      .then(load)
      .catch(() => setError('Failed to process refund'))
  }

  const handleCloseShift = () => {
    cashierAPI.closeShift()
      .then(() => setShiftClosed(true))
      .catch(() => setError('Failed to close shift'))
  }

  const todayTotal = revenue?.total || completed.reduce((s, p) => s + (p.total || p.amount || 0), 0)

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2">
            <CreditCard className="w-8 h-8" />
            Cashier Dashboard
          </h1>
          <p className="text-luxury-gray-400 mt-1">Process payments and manage transactions</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="px-4 py-2 border border-luxury-gray-600 rounded-lg text-luxury-gray-300 hover:text-luxury-gold hover:border-luxury-gold transition text-sm flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={handleCloseShift}
            disabled={shiftClosed}
            className="px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition text-sm disabled:opacity-40"
          >
            {shiftClosed ? 'Shift Closed ✓' : 'Close Shift'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxury-gray-400 text-sm">Pending Payments</p>
              <p className="text-3xl font-bold text-yellow-500">{queue.length}</p>
            </div>
            <Clock className="w-10 h-10 text-yellow-500 opacity-50" />
          </div>
        </div>
        <div className="glass-card p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxury-gray-400 text-sm">Completed Today</p>
              <p className="text-3xl font-bold text-green-500">{revenue?.count || completed.length}</p>
            </div>
            <CheckCircle className="w-10 h-10 text-green-500 opacity-50" />
          </div>
        </div>
        <div className="glass-card p-4 border-l-4 border-luxury-gold">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxury-gray-400 text-sm">Today's Revenue</p>
              <p className="text-3xl font-bold text-luxury-gold">{todayTotal} MAD</p>
            </div>
            <TrendingUp className="w-10 h-10 text-luxury-gold opacity-50" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Payment Queue */}
        <div className="glass-card p-6">
          <h2 className="font-serif font-bold text-luxury-gold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Pending Payments
          </h2>

          {queue.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <p className="text-luxury-gray-400">All payments processed</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queue.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelected(selected?.id === order.id ? null : order)}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    selected?.id === order.id
                      ? 'bg-luxury-gold/10 border-luxury-gold'
                      : 'bg-luxury-black/30 border-luxury-gray-700 hover:border-luxury-gold/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-luxury-white">
                      {order.order_number || `#${order.id}`}
                    </span>
                    <span className="text-luxury-gold font-bold">
                      {order.total || order.total_amount} MAD
                    </span>
                  </div>
                  <p className="text-sm text-luxury-gray-400">
                    {order.table_number ? `Table ${order.table_number}` : order.type || 'Takeaway'}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Process Payment */}
        <div className="glass-card p-6">
          <h2 className="font-serif font-bold text-luxury-gold text-lg mb-4 flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            {selected ? 'Process Payment' : 'Select an Order'}
          </h2>

          {selected ? (
            <div>
              {/* Items */}
              <div className="space-y-2 mb-4 pb-4 border-b border-luxury-gray-700">
                {(selected.items || selected.order_items || []).map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-luxury-gray-300">
                      {item.quantity}x {item.name || item.menu_item?.name}
                    </span>
                    <span className="text-luxury-gray-400">
                      {(item.price || item.unit_price || 0) * item.quantity} MAD
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-2 mb-6">
                {selected.subtotal && (
                  <div className="flex justify-between text-sm">
                    <span className="text-luxury-gray-400">Subtotal</span>
                    <span className="text-luxury-gray-300">{selected.subtotal} MAD</span>
                  </div>
                )}
                {selected.tax && (
                  <div className="flex justify-between text-sm">
                    <span className="text-luxury-gray-400">Tax</span>
                    <span className="text-luxury-gray-300">{selected.tax} MAD</span>
                  </div>
                )}
                {selected.delivery_fee && (
                  <div className="flex justify-between text-sm">
                    <span className="text-luxury-gray-400">Delivery Fee</span>
                    <span className="text-luxury-gray-300">{selected.delivery_fee} MAD</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-luxury-gray-700">
                  <span className="text-luxury-white">Total</span>
                  <span className="text-luxury-gold">{selected.total || selected.total_amount} MAD</span>
                </div>
              </div>

              {/* Payment methods */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => processPayment(selected.id, 'cash')}
                  disabled={processing}
                  className="flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition disabled:opacity-50"
                >
                  <Banknote className="w-5 h-5" />
                  Cash
                </button>
                <button
                  onClick={() => processPayment(selected.id, 'card')}
                  disabled={processing}
                  className="flex items-center justify-center gap-2 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition disabled:opacity-50"
                >
                  <CreditCard className="w-5 h-5" />
                  Card
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 text-luxury-gray-600 mx-auto mb-4" />
              <p className="text-luxury-gray-400">Select an order to process payment</p>
            </div>
          )}
        </div>
      </div>

      {/* Completed Transactions */}
      <div className="glass-card p-6">
        <h2 className="font-serif font-bold text-luxury-gold text-lg mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          Recent Transactions
        </h2>

        {completed.length === 0 ? (
          <p className="text-luxury-gray-400 text-center py-4">No transactions yet today</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-luxury-gray-400 text-sm border-b border-luxury-gray-700">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Table</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Refund</th>
                </tr>
              </thead>
              <tbody>
                {completed.map((p) => (
                  <tr key={p.id} className="border-b border-luxury-gray-800">
                    <td className="py-3 font-medium text-luxury-white">
                      {p.order_number || p.order?.order_number || `#${p.id}`}
                    </td>
                    <td className="py-3 text-luxury-gray-400">
                      {p.table_number || p.order?.table_number ? `Table ${p.table_number || p.order?.table_number}` : '—'}
                    </td>
                    <td className="py-3 text-luxury-gold font-medium">
                      {p.total || p.amount} MAD
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                        p.payment_method === 'cash'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {p.payment_method === 'cash'
                          ? <Banknote className="w-3 h-3" />
                          : <CreditCard className="w-3 h-3" />}
                        {p.payment_method || '—'}
                      </span>
                    </td>
                    <td className="py-3 text-luxury-gray-400 text-sm">
                      {p.paid_at || p.created_at
                        ? new Date(p.paid_at || p.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        : '—'}
                    </td>
                    <td className="py-3">
                      {!p.refunded && (
                        <button
                          onClick={() => handleRefund(p.id)}
                          className="text-xs text-red-400 border border-red-500/30 px-2 py-1 rounded hover:bg-red-500/10 transition"
                        >
                          Refund
                        </button>
                      )}
                      {p.refunded && (
                        <span className="text-xs text-luxury-gray-600">Refunded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
