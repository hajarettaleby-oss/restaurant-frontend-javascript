import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CashierPayments from './Payments'

const SECTIONS = [
  { key: 'payments', label: 'Payments',       icon: '💳' },
]

export default function CashierPanel() {
  const [active, setActive]       = useState('payments')
  const [sidebarOpen, setSidebar] = useState(true)
  const navigate                  = useNavigate()

  const renderSection = () => {
    switch (active) {
      case 'payments': return <CashierPayments />
      default:         return null
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' }}>

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 220 : 60,
        background: '#1a1918',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s',
        flexShrink: 0,
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '1.25rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '0.5px solid rgba(255,255,255,0.08)',
          minHeight: 56,
        }}>
          {sidebarOpen && (
            <span style={{ fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap' }}>Cashier Panel</span>
          )}
          <button
            onClick={() => setSidebar(!sidebarOpen)}
            style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 18, padding: 0, marginLeft: 'auto' }}
          >
            ☰
          </button>
        </div>

        <nav style={{ flex: 1, padding: '0.5rem 0' }}>
          {SECTIONS.map((s) => {
            const isActive = active === s.key
            return (
              <button
                key={s.key}
                onClick={() => setActive(s.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '10px 1rem',
                  background: isActive ? 'rgba(255,255,255,0.08)' : 'none',
                  border: 'none',
                  borderLeft: isActive ? '3px solid #d4a017' : '3px solid transparent',
                  color: isActive ? '#d4a017' : '#999',
                  cursor: 'pointer', fontSize: 13, textAlign: 'left',
                  transition: 'all 0.15s', whiteSpace: 'nowrap',
                }}
              >
                <span style={{ fontSize: 15, minWidth: 20, textAlign: 'center' }}>{s.icon}</span>
                {sidebarOpen && s.label}
              </button>
            )
          })}
        </nav>

        <div style={{ padding: '0.75rem', borderTop: '0.5px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '9px 0.75rem',
              background: 'none', border: '0.5px solid rgba(255,255,255,0.1)',
              borderRadius: 8, color: '#f09595', cursor: 'pointer',
              fontSize: 13, whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontSize: 15, minWidth: 20, textAlign: 'center' }}>🚪</span>
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, background: '#111110', overflowY: 'auto', minWidth: 0 }}>
        <div style={{
          padding: '1rem 2rem',
          background: '#1a1918',
          borderBottom: '0.5px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontWeight: 500, fontSize: 15, color: '#d4a017' }}>
            {SECTIONS.find((s) => s.key === active)?.label}
          </span>
          <span style={{ fontSize: 13, color: '#666' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
        <div style={{ padding: '2rem' }}>
          {renderSection()}
        </div>
      </main>
    </div>
  )
}
