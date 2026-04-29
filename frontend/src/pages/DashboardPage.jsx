// src/pages/DashboardPage.jsx

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { appointmentService } from '../services/dataService'
import { fmtDate, getErrMsg } from '../utils/helpers'
import StatusBadge from '../components/common/StatusBadge'
import Spinner from '../components/common/Spinner'

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    appointmentService.list({ limit: 5, offset: 0 })
      .then(r => setData(r.data))
      .catch(e => console.error(getErrMsg(e)))
      .finally(() => setLoading(false))
  }, [])

  const statsByStatus = (status) =>
    data?.items?.filter(a => a.status === status).length ?? 0

  const statCards = [
    { label: 'Total Appointments', value: data?.total ?? 0, color: 'var(--navy)', bg: '#e8f0fa' },
    { label: 'Pending',    value: statsByStatus('pending'),   color: '#b06a00', bg: '#fff3e0' },
    { label: 'Confirmed',  value: statsByStatus('confirmed'), color: '#057a5a', bg: '#e0f7f1' },
    { label: 'Completed',  value: statsByStatus('completed'), color: '#1a60a8', bg: '#e8f4ff' },
  ]

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2>Dashboard</h2>
        <p className="text-muted mt-1">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {statCards.map(({ label, value, color, bg }) => (
          <div key={label} className="card" style={{ padding: '20px 22px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 40, height: 40, borderRadius: 10, background: bg, marginBottom: 12,
            }}>
              <span style={{ fontSize: '1.1rem', color }}>●</span>
            </div>
            <div style={{ fontSize: '1.8rem', fontFamily: 'var(--font-display)', color: 'var(--navy)' }}>
              {value}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
        {user?.role === 'patient' && (
          <Link to="/book" className="btn btn-primary">＋ Book Appointment</Link>
        )}
        <Link to="/appointments" className="btn btn-secondary">View All Appointments</Link>
        <Link to="/doctors" className="btn btn-secondary">Browse Doctors</Link>
        {user?.role === 'patient' && (
          <Link to="/files" className="btn btn-secondary">Upload Report</Link>
        )}
      </div>

      {/* Recent appointments */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h3>Recent Appointments</h3>
          <Link to="/appointments" style={{ fontSize: '0.85rem', color: 'var(--teal)' }}>View all →</Link>
        </div>

        {loading ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <div className="empty-state">
            <p>No appointments yet.</p>
            {user?.role === 'patient' && (
              <Link to="/book" className="btn btn-primary btn-sm" style={{ marginTop: 16 }}>Book your first</Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Doctor</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map(a => (
                  <tr key={a.id}>
                    <td><span style={{ color: 'var(--muted)' }}>#{a.id}</span></td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.doctor.user.full_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{a.doctor.specialization}</div>
                    </td>
                    <td>{a.patient.user.full_name}</td>
                    <td>{fmtDate(a.appointment_date)}</td>
                    <td>{a.appointment_time}</td>
                    <td><StatusBadge status={a.status} /></td>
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
