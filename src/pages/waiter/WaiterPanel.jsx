import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Bell, CheckCircle, Clock, MapPin, Coffee, RefreshCw, Search } from 'lucide-react'
import { waiterAPI } from '../../services/api'

function WaiterOrders() {
  const [tables, setTables] = useState([])
  const [readyOrders, setReadyOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([waiterAPI.getAssignedTables(), waiterAPI.getReadyOrders()])
      .then(([t, o]) => {
        setTables(t.data?.tables || t.data || [])
        setReadyOrders(o.data?.orders || o.data || [])
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const markServed = (id) => waiterAPI.markServed(id).then(() => setReadyOrders(readyOrders.filter(o => o.id !== id)))
  const updateTableStatus = (id, status) => waiterAPI.updateTableStatus(id, status).then(load)

  const stats = {
    available: tables.filter(t => t.status === 'available').length,
    occupied:  tables.filter(t => t.status === 'occupied').length,
    reserved:  tables.filter(t => t.status === 'reserved').length,
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2"><Coffee className="w-8 h-8" />Waiter Dashboard</h1>
        <button onClick={load} className="px-4 py-2 border border-luxury-gray-600 rounded-lg text-luxury-gray-300 hover:text-luxury-gold text-sm flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
      </div>
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-4 border-l-4 border-green-500"><p className="text-luxury-gray-400 text-sm">Available</p><p className="text-3xl font-bold text-green-500">{stats.available}</p></div>
        <div className="glass-card p-4 border-l-4 border-blue-500"><p className="text-luxury-gray-400 text-sm">Occupied</p><p className="text-3xl font-bold text-blue-500">{stats.occupied}</p></div>
        <div className="glass-card p-4 border-l-4 border-yellow-500"><p className="text-luxury-gray-400 text-sm">Reserved</p><p className="text-3xl font-bold text-yellow-500">{stats.reserved}</p></div>
      </div>
      {readyOrders.length > 0 && (
        <div className="glass-card p-4 border-l-4 border-luxury-gold">
          <div className="flex items-center gap-2 mb-4"><Bell className="w-5 h-5 text-luxury-gold animate-pulse" /><h2 className="font-bold text-luxury-gold">Orders Ready</h2></div>
          {readyOrders.map(order => (
            <div key={order.id} className="flex items-center justify-between bg-luxury-black/30 p-3 rounded-lg mb-2">
              <div><span className="font-bold text-luxury-white">{order.order_number || `#${order.id}`}</span> <span className="text-luxury-gray-400">Table {order.table_number || '?'}</span></div>
              <button onClick={() => markServed(order.id)} className="px-4 py-2 bg-luxury-gold text-luxury-black rounded-lg font-medium hover:bg-yellow-400">Delivered</button>
            </div>
          ))}
        </div>
      )}
      <div>
        <h2 className="font-serif font-bold text-luxury-gold text-lg mb-4">Table Overview</h2>
        {tables.length === 0 ? <p className="text-center text-luxury-gray-500 py-8">No tables assigned</p> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map(table => (
              <motion.div key={table.id} whileHover={{ scale: 1.02 }} className={`glass-card p-4 border-2 ${table.status === 'available' ? 'border-green-500/50' : table.status === 'occupied' ? 'border-blue-500/50' : 'border-yellow-500/50'}`}>
                <div className="flex justify-between mb-2"><span className="text-2xl font-bold text-luxury-white">T{table.number || table.table_number}</span><span className={`w-3 h-3 rounded-full ${table.status === 'available' ? 'bg-green-500' : table.status === 'occupied' ? 'bg-blue-500' : 'bg-yellow-500'}`}></span></div>
                <p className="text-luxury-gray-400 text-sm mb-3">{table.guests || 0}/{table.capacity} guests</p>
                {table.status === 'available' && <button onClick={() => updateTableStatus(table.id, 'occupied')} className="w-full py-1.5 bg-green-500/20 text-green-400 rounded-lg text-sm">Seat Guests</button>}
                {table.status === 'occupied' && <button onClick={() => updateTableStatus(table.id, 'available')} className="w-full py-1.5 bg-red-500/20 text-red-400 rounded-lg text-sm">Free Table</button>}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TableLookup() {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [waiterId, setWaiterId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    waiterAPI.getAssignedTables()
      .then(r => setTables(r.data?.tables || r.data || []))
      .catch(() => setError('Failed to load tables'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = tables.filter(t => (t.table_number || t.number || '').toLowerCase().includes(search.toLowerCase()))

  const updateStatus = (tableId, status) => {
    waiterAPI.updateTableStatus(tableId, status)
      .then(() => { setTables(tables.map(t => t.id === tableId ? { ...t, status } : t)); setSelected(null) })
      .catch(() => setError('Failed to update'))
  }

  const handleTransfer = (tableId) => {
    if (!waiterId) return
    waiterAPI.transferTable(tableId, waiterId).then(() => { setWaiterId(''); setSelected(null) }).catch(() => setError('Failed to transfer'))
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2"><Search className="w-8 h-8" />Table Lookup</h1>
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-gray-500" />
        <input type="text" placeholder="Search table..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full bg-luxury-gray-800 border border-luxury-gray-600 rounded-lg pl-9 pr-3 py-2 text-luxury-white text-sm focus:outline-none focus:border-luxury-gold" />
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-luxury-gold"></div></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filtered.map(table => (
              <button key={table.id} onClick={() => setSelected(selected?.id === table.id ? null : table)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition flex items-center justify-between ${selected?.id === table.id ? 'border-luxury-gold bg-luxury-gold/10' : 'border-luxury-gray-700 hover:border-luxury-gray-500'}`}>
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${table.status === 'available' ? 'bg-green-500' : table.status === 'occupied' ? 'bg-blue-500' : 'bg-yellow-500'}`}></span>
                  <div>
                    <p className={`font-medium text-sm ${selected?.id === table.id ? 'text-luxury-gold' : 'text-luxury-white'}`}>Table {table.table_number || table.number}</p>
                    <p className="text-xs text-luxury-gray-500">{table.capacity} guests · {table.status}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {selected && (
            <div className="glass-card p-5 space-y-4 h-fit">
              <div className="flex justify-between pb-3 border-b border-luxury-gray-700">
                <h3 className="font-bold text-luxury-gold text-lg">Table {selected.table_number || selected.number}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${selected.status === 'available' ? 'bg-green-500/20 text-green-400' : selected.status === 'occupied' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{selected.status}</span>
              </div>
              <div>
                <p className="text-xs text-luxury-gray-500 mb-2 uppercase tracking-wider">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {['available', 'occupied', 'reserved', 'cleaning'].map(s => (
                    <button key={s} onClick={() => updateStatus(selected.id, s)} disabled={selected.status === s}
                      className={`px-3 py-1.5 rounded-lg text-xs capitalize transition ${selected.status === s ? 'bg-luxury-gold text-luxury-black' : 'border border-luxury-gray-600 text-luxury-gray-300 hover:border-luxury-gold hover:text-luxury-gold'} disabled:opacity-50`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-luxury-gray-500 mb-2 uppercase tracking-wider">Transfer to Waiter</p>
                <div className="flex gap-2">
                  <input type="number" placeholder="Waiter ID..." value={waiterId} onChange={e => setWaiterId(e.target.value)}
                    className="flex-1 bg-luxury-gray-800 border border-luxury-gray-600 rounded-lg px-3 py-2 text-luxury-white text-sm focus:outline-none focus:border-luxury-gold" />
                  <button onClick={() => handleTransfer(selected.id)} disabled={!waiterId}
                    className="px-4 py-2 bg-luxury-gold text-luxury-black rounded-lg text-sm font-medium disabled:opacity-50">Transfer</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function WaiterSchedule() {
  const [schedule, setSchedule] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    waiterAPI.getSchedule()
      .then(r => setSchedule(r.data?.schedule || r.data))
      .catch(() => setError('Failed to load schedule'))
      .finally(() => setLoading(false))
  }, [])

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const fmt = (v) => { if (!v) return null; if (/^\d{2}:\d{2}/.test(v)) return v.slice(0,5); try { return new Date(v).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false}) } catch { return v } }
  const s = fmt(schedule?.shift_start), e = fmt(schedule?.shift_end)

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-luxury-gold"></div></div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif font-bold text-luxury-gold">🗓 My Schedule</h1>
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {days.map(day => {
          const isToday = day === today
          return (
            <div key={day} className={`glass-card p-4 border ${isToday ? 'border-luxury-gold/50' : 'border-luxury-gray-700'}`}>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  {isToday && <span className="w-2 h-2 rounded-full bg-luxury-gold"></span>}
                  <span className={`font-medium ${isToday ? 'text-luxury-gold' : 'text-luxury-white'}`}>{day}</span>
                  {isToday && <span className="text-xs text-luxury-gold bg-luxury-gold/10 px-2 py-0.5 rounded-full">Today</span>}
                </div>
                <span className="text-sm text-luxury-gray-400">{s ? `${s} — ${e}` : 'Day off'}</span>
              </div>
            </div>
          )
        })}
      </div>
      {s && <div className="glass-card p-4 border border-luxury-gold/30"><p className="text-sm text-luxury-gray-400 mb-1">Current Shift</p><p className="text-luxury-gold font-medium">{s} — {e}</p><p className="text-xs text-luxury-gray-500 mt-1">{schedule?.is_on_shift ? '🟢 On shift' : '🔴 Off shift'}</p></div>}
    </div>
  )
}

const SECTIONS = [
  { key: 'orders', label: 'Dashboard', icon: '🍽️' },
  { key: 'table', label: 'Table Lookup', icon: '🪑' },
  { key: 'schedule', label: 'My Schedule', icon: '🗓' },
]

export default function WaiterPanel() {
  const [active, setActive] = useState('orders')
  const [sidebarOpen, setSidebar] = useState(true)
  const navigate = useNavigate()

  const renderSection = () => {
    switch (active) {
      case 'orders': return <WaiterOrders />
      case 'table': return <TableLookup />
      case 'schedule': return <WaiterSchedule />
      default: return null
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      <aside style={{ width: sidebarOpen ? 220 : 60, background: '#1a1918', color: '#fff', display: 'flex', flexDirection: 'column', transition: 'width 0.2s', flexShrink: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '0.5px solid rgba(255,255,255,0.08)', minHeight: 56 }}>
          {sidebarOpen && <span style={{ fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap' }}>Waiter Panel</span>}
          <button onClick={() => setSidebar(!sidebarOpen)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 18, padding: 0, marginLeft: 'auto' }}>☰</button>
        </div>
        <nav style={{ flex: 1, padding: '0.5rem 0' }}>
          {SECTIONS.map(s => {
            const isActive = active === s.key
            return <button key={s.key} onClick={() => setActive(s.key)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 1rem', background: isActive ? 'rgba(255,255,255,0.08)' : 'none', border: 'none', borderLeft: isActive ? '3px solid #d4a017' : '3px solid transparent', color: isActive ? '#d4a017' : '#999', cursor: 'pointer', fontSize: 13, textAlign: 'left', transition: 'all 0.15s', whiteSpace: 'nowrap' }}><span style={{ fontSize: 15, minWidth: 20, textAlign: 'center' }}>{s.icon}</span>{sidebarOpen && s.label}</button>
          })}
        </nav>
        <div style={{ padding: '0.75rem', borderTop: '0.5px solid rgba(255,255,255,0.08)' }}>
          <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login') }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 0.75rem', background: 'none', border: '0.5px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f09595', cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap' }}><span style={{ fontSize: 15, minWidth: 20, textAlign: 'center' }}>🚪</span>{sidebarOpen && 'Logout'}</button>
        </div>
      </aside>
      <main style={{ flex: 1, background: '#111110', overflowY: 'auto', minWidth: 0 }}>
        <div style={{ padding: '1rem 2rem', background: '#1a1918', borderBottom: '0.5px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 500, fontSize: 15, color: '#d4a017' }}>{SECTIONS.find(s => s.key === active)?.label}</span>
          <span style={{ fontSize: 13, color: '#666' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div style={{ padding: '2rem' }}>{renderSection()}</div>
      </main>
    </div>
  )
}