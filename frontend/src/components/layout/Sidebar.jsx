// src/components/layout/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/dashboard',    label: 'Dashboard',    icon: IconHome,        roles: ['doctor','patient','admin'] },
  { to: '/doctors',      label: 'Doctors',      icon: IconStethoscope, roles: ['doctor','patient','admin'] },
  { to: '/patients',     label: 'Patients',     icon: IconUsers,       roles: ['doctor','admin'] },
  { to: '/appointments', label: 'Appointments', icon: IconCalendar,    roles: ['doctor','patient','admin'] },
  { to: '/book',         label: 'Book Appointment', icon: IconPlus,    roles: ['patient'] },
  { to: '/files',        label: 'My Reports',   icon: IconFile,        roles: ['patient'] },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const visibleItems = navItems.filter(
    item => !user || item.roles.includes(user.role)
  )

  return (
    <aside style={{
      width: 240, flexShrink: 0,
      background: 'var(--navy)',
      display: 'flex', flexDirection: 'column',
      height: '100vh', position: 'sticky', top: 0,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--teal)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            color: '#fff', fontSize: '1.2rem', letterSpacing: '-0.02em',
          }}>MedBook</span>
        </div>
      </div>

      {/* User chip */}
      {user && (
        <div style={{
          margin: '0 16px 20px',
          padding: '12px 14px',
          background: 'rgba(255,255,255,0.07)',
          borderRadius: 10,
        }}>
          <div style={{ color: '#fff', fontSize: '0.88rem', fontWeight: 600,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user.full_name}
          </div>
          <div style={{
            color: 'var(--teal-light)', fontSize: '0.75rem',
            textTransform: 'capitalize', marginTop: 2,
          }}>{user.role}</div>
        </div>
      )}

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '0 12px' }}>
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8, marginBottom: 2,
            color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
            background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
            textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
            transition: 'all 0.15s',
            borderLeft: isActive ? '3px solid var(--teal)' : '3px solid transparent',
          })}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '16px 12px 24px' }}>
        <button
          onClick={() => { logout(); navigate('/login') }}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            background: 'rgba(224,82,82,0.15)', color: '#e07070',
            border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)',
            fontSize: '0.9rem', textAlign: 'left', display: 'flex',
            alignItems: 'center', gap: 10, transition: 'background 0.15s',
          }}
        >
          <IconLogout size={16} /> Sign out
        </button>
      </div>
    </aside>
  )
}

// ── Inline SVG icon components ───────────────────
function SvgIcon({ d, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {Array.isArray(d)
        ? d.map((path, i) => <path key={i} d={path} />)
        : <path d={d} />}
    </svg>
  )
}

function IconHome({ size })        { return <SvgIcon size={size} d={['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z','M9 22V12h6v10']} /> }
function IconStethoscope({ size }) { return <SvgIcon size={size} d="M4.5 4.5a3 3 0 0 0 0 6h1v2a7 7 0 0 0 14 0v-2h1a3 3 0 0 0 0-6H4.5z" /> }
function IconUsers({ size })       { return <SvgIcon size={size} d={['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2','M23 21v-2a4 4 0 0 0-3-3.87','M16 3.13a4 4 0 0 1 0 7.75','M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0']} /> }
function IconCalendar({ size })    { return <SvgIcon size={size} d={['M8 2v4','M16 2v4','M3 8h18','M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z']} /> }
function IconPlus({ size })        { return <SvgIcon size={size} d={['M12 5v14','M5 12h14']} /> }
function IconFile({ size })        { return <SvgIcon size={size} d={['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z','M14 2v6h6']} /> }
function IconLogout({ size })      { return <SvgIcon size={size} d={['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4','M16 17l5-5-5-5','M21 12H9']} /> }
