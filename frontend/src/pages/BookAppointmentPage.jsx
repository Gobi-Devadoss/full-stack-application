// src/pages/BookAppointmentPage.jsx

import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { doctorService, appointmentService } from '../services/dataService'
import { getErrMsg } from '../utils/helpers'
import Spinner from '../components/common/Spinner'

export default function BookAppointmentPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const prefill   = location.state || {}    // pre-filled from doctor card

  const [doctors,  setDoctors]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [submitting, setSub]    = useState(false)
  const [form, setForm]         = useState({
    doctor_id:        prefill.doctorId ? String(prefill.doctorId) : '',
    appointment_date: '',
    appointment_time: '09:00',
    reason:           '',
  })

  useEffect(() => {
    doctorService.list({ limit: 100 })
      .then(r => setDoctors(r.data.items.filter(d => d.available)))
      .catch(e => console.error(getErrMsg(e)))
      .finally(() => setLoading(false))
  }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.doctor_id) { toast.error('Please select a doctor'); return }
    if (!form.appointment_date) { toast.error('Please pick a date'); return }
    setSub(true)
    try {
      await appointmentService.book({
        ...form,
        doctor_id: Number(form.doctor_id),
      })
      toast.success('Appointment booked successfully!')
      navigate('/appointments')
    } catch (err) {
      toast.error(getErrMsg(err))
    } finally {
      setSub(false)
    }
  }

  // Minimum date = today
  const today = new Date().toISOString().split('T')[0]

  const selectedDoc = doctors.find(d => d.id === Number(form.doctor_id))

  return (
    <div className="page-enter" style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h2>Book an Appointment</h2>
        <p className="text-muted mt-1">Fill in the details to schedule a visit with a doctor.</p>
      </div>

      {loading ? <Spinner /> : (
        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Doctor selector */}
            <div className="form-group">
              <label>Select Doctor</label>
              <select className="form-control" value={form.doctor_id} onChange={set('doctor_id')} required>
                <option value="">— Choose a doctor —</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.user.full_name} — {d.specialization} ({d.experience_years} yrs)
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor info chip */}
            {selectedDoc && (
              <div style={{
                padding: '14px 16px', borderRadius: 'var(--radius-sm)',
                background: 'var(--off-white)', display: 'flex', gap: 14,
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: '50%',
                  background: 'var(--teal)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, flexShrink: 0,
                }}>
                  {selectedDoc.user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{selectedDoc.user.full_name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                    {selectedDoc.qualification} · {selectedDoc.specialization}
                  </div>
                </div>
              </div>
            )}

            {/* Date and time */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label>Date</label>
                <input
                  className="form-control" type="date"
                  min={today}
                  value={form.appointment_date}
                  onChange={set('appointment_date')}
                  required
                />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input
                  className="form-control" type="time"
                  value={form.appointment_time}
                  onChange={set('appointment_time')}
                  required
                />
              </div>
            </div>

            {/* Reason */}
            <div className="form-group">
              <label>Reason for visit <span style={{ color: 'var(--muted)', fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Describe your symptoms or reason for the appointment…"
                value={form.reason}
                onChange={set('reason')}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}
                style={{ flex: 1 }}>
                {submitting
                  ? <><span className="spin" /> Booking…</>
                  : '✓ Confirm Booking'
                }
              </button>
              <button type="button" className="btn btn-secondary"
                onClick={() => navigate(-1)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
