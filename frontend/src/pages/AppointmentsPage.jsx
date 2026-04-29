// src/pages/AppointmentsPage.jsx

import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { appointmentService } from '../services/dataService'
import { fmtDate, getErrMsg } from '../utils/helpers'
import StatusBadge from '../components/common/StatusBadge'
import Spinner from '../components/common/Spinner'
import Pagination from '../components/common/Pagination'

const STATUSES = ['', 'pending', 'confirmed', 'cancelled', 'completed']

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [items,   setItems]   = useState([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('')
  const [offset,  setOffset]  = useState(0)
  const LIMIT = 10

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: LIMIT, offset }
      if (filter) params.status_filter = filter
      const r = await appointmentService.list(params)
      setItems(r.data.items)
      setTotal(r.data.total)
    } catch (e) {
      console.error(getErrMsg(e))
    } finally {
      setLoading(false)
    }
  }, [filter, offset])

  useEffect(() => { fetchData() }, [fetchData])
  useEffect(() => { setOffset(0) }, [filter])

  async function handleStatusChange(id, status) {
    try {
      await appointmentService.updateStatus(id, { status })
      toast.success(`Status updated to "${status}"`)
      fetchData()
    } catch (e) {
      toast.error(getErrMsg(e))
    }
  }

  const isDoctor = user?.role === 'doctor' || user?.role === 'admin'

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Appointments</h2>
          <p className="text-muted mt-1">{total} total records</p>
        </div>

        {/* Status filter */}
        <select
          className="form-control"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="">All statuses</option>
          {STATUSES.filter(Boolean).map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : !items.length ? (
        <div className="empty-state card"><p>No appointments found.</p></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Doctor</th>
                  <th>Patient</th>
                  <th>Date & Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {isDoctor && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.map(a => (
                  <tr key={a.id}>
                    <td><span style={{ color: 'var(--muted)' }}>#{a.id}</span></td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.doctor.user.full_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{a.doctor.specialization}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{a.patient.user.full_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{a.patient.user.email}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.9rem' }}>{fmtDate(a.appointment_date)}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{a.appointment_time}</div>
                    </td>
                    <td style={{ maxWidth: 160, fontSize: '0.85rem', color: 'var(--muted)' }}>
                      {a.reason || '—'}
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                    {isDoctor && (
                      <td>
                        <StatusActionButtons
                          status={a.status}
                          onAction={(s) => handleStatusChange(a.id, s)}
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
    </div>
  )
}

function StatusActionButtons({ status, onAction }) {
  const actions = {
    pending:   ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  }
  const next = actions[status] || []
  if (!next.length) return <span className="text-muted" style={{ fontSize: '0.8rem' }}>—</span>

  const colors = { confirmed: 'var(--teal)', cancelled: 'var(--danger)', completed: '#1a60a8' }

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {next.map(s => (
        <button
          key={s}
          onClick={() => onAction(s)}
          className="btn btn-sm"
          style={{
            background: colors[s] + '15',
            color: colors[s],
            border: `1px solid ${colors[s]}`,
            padding: '4px 10px',
          }}
        >
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </button>
      ))}
    </div>
  )
}
