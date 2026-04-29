// src/pages/DoctorsPage.jsx

import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { doctorService } from '../services/dataService'
import { getErrMsg } from '../utils/helpers'
import Spinner from '../components/common/Spinner'
import Pagination from '../components/common/Pagination'
import { useAuth } from '../context/AuthContext'

const SPECIALIZATIONS = [
  'All', 'Cardiology', 'Dermatology', 'General', 'Neurology',
  'Orthopedics', 'Pediatrics', 'Psychiatry', 'Radiology',
]

export default function DoctorsPage() {
  const { user } = useAuth()
  const [doctors,  setDoctors]  = useState([])
  const [total,    setTotal]    = useState(0)
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [spec,     setSpec]     = useState('')
  const [offset,   setOffset]   = useState(0)
  const LIMIT = 9

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: LIMIT, offset }
      if (search) params.search = search
      if (spec && spec !== 'All') params.specialization = spec
      const r = await doctorService.list(params)
      setDoctors(r.data.items)
      setTotal(r.data.total)
    } catch (e) {
      console.error(getErrMsg(e))
    } finally {
      setLoading(false)
    }
  }, [search, spec, offset])

  useEffect(() => { fetchDoctors() }, [fetchDoctors])

  // Reset offset on filter change
  useEffect(() => { setOffset(0) }, [search, spec])

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2>Doctors</h2>
          <p className="text-muted mt-1">{total} doctors available</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="form-control"
          placeholder="🔍  Search by name…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 260 }}
        />
        <select className="form-control" value={spec} onChange={e => setSpec(e.target.value)} style={{ maxWidth: 200 }}>
          {SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setSpec('') }}>
          Clear
        </button>
      </div>

      {/* Doctor cards */}
      {loading ? (
        <Spinner />
      ) : !doctors.length ? (
        <div className="empty-state card"><p>No doctors found for the current filters.</p></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
          {doctors.map(doc => (
            <DoctorCard key={doc.id} doc={doc} isPatient={user?.role === 'patient'} />
          ))}
        </div>
      )}

      <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
    </div>
  )
}

function DoctorCard({ doc, isPatient }) {
  const initials = doc.user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const colors   = ['#0a8f7a', '#1a60a8', '#7a3fa0', '#b06a00', '#c74040']
  const color    = colors[doc.id % colors.length]

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', transition: 'box-shadow 0.2s', cursor: 'default' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
    >
      {/* Card header */}
      <div style={{
        height: 6, background: color,
      }} />
      <div style={{ padding: '20px 20px 16px' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: color + '22', color, fontFamily: 'var(--font-display)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', fontWeight: 700, flexShrink: 0,
          }}>{initials}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--navy)' }}>
              {doc.user.full_name}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--teal)', marginTop: 2 }}>
              {doc.specialization}
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
          <span>🎓 {doc.qualification}</span>
          <span>📅 {doc.experience_years} yrs experience</span>
          {doc.bio && <span style={{ fontStyle: 'italic', marginTop: 4 }}>{doc.bio.slice(0, 80)}{doc.bio.length > 80 ? '…' : ''}</span>}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{
            padding: '3px 10px', borderRadius: 100,
            fontSize: '0.75rem', fontWeight: 600,
            background: doc.available ? '#e0f7f1' : '#fdecea',
            color: doc.available ? '#057a5a' : '#b33',
          }}>
            {doc.available ? '● Available' : '● Unavailable'}
          </span>
          {isPatient && doc.available && (
            <Link to="/book" state={{ doctorId: doc.id, doctorName: doc.user.full_name }}
              className="btn btn-primary btn-sm">
              Book
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
