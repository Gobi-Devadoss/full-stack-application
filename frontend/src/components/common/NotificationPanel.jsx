// src/components/common/NotificationPanel.jsx
// Shows a bell icon with unread count; clicking opens a dropdown of WS events

import { useState } from 'react'
import { useWs } from '../../context/WsContext'
import { capitalize } from '../../utils/helpers'

export default function NotificationPanel() {
  const { notifications, clearNotif } = useWs()
  const [open, setOpen] = useState(false)
  const unread = notifications.length

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          position: 'relative', padding: '6px',
        }}
        aria-label="Notifications"
      >
        {/* Bell SVG */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={unread ? 'var(--gold)' : 'var(--muted)'}
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            background: 'var(--danger)', color: '#fff',
            borderRadius: '50%', width: 16, height: 16,
            fontSize: '0.65rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontWeight: 700,
          }}>{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '110%',
          width: 320, background: '#fff',
          borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--off-white)',
          zIndex: 200, overflow: 'hidden',
        }}>
          <div style={{
            padding: '12px 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderBottom: '1px solid var(--off-white)',
          }}>
            <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
            {unread > 0 && (
              <button
                onClick={() => notifications.forEach(n => clearNotif(n.id))}
                style={{ fontSize: '0.75rem', color: 'var(--teal)', background: 'none',
                  border: 'none', cursor: 'pointer' }}
              >Clear all</button>
            )}
          </div>

          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <p style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)',
                fontSize: '0.88rem' }}>No notifications yet</p>
            ) : (
              notifications.map(n => (
                <div key={n.id} style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--off-white)',
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: n.event === 'new_appointment' ? 'var(--teal)' : 'var(--gold)',
                    marginTop: 6, flexShrink: 0,
                  }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--navy)', margin: 0 }}>
                      {n.event === 'new_appointment'
                        ? `New appointment from ${n.patient_name} on ${n.date} at ${n.time}`
                        : `Appointment #${n.appointment_id} → ${capitalize(n.new_status)}`
                      }
                    </p>
                  </div>
                  <button
                    onClick={() => clearNotif(n.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--muted)', fontSize: '1rem', lineHeight: 1 }}
                  >×</button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
