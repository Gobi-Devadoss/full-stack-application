// src/components/layout/AppLayout.jsx
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import NotificationPanel from '../common/NotificationPanel'
import { useAuth } from '../../context/AuthContext'

export default function AppLayout() {
  const { user } = useAuth()

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          height: 60, background: '#fff',
          borderBottom: '1px solid var(--off-white)',
          display: 'flex', alignItems: 'center',
          padding: '0 28px', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 100,
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Welcome back, <strong style={{ color: 'var(--navy)' }}>{user?.full_name}</strong>
          </div>
          <NotificationPanel />
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '32px 28px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
