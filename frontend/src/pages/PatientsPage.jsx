// src/pages/PatientsPage.jsx

import { useEffect, useState, useCallback } from 'react'
import { patientService } from '../services/dataService'
import { getErrMsg } from '../utils/helpers'
import Spinner from '../components/common/Spinner'
import Pagination from '../components/common/Pagination'

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [total,    setTotal]    = useState(0)
  const [loading,  setLoading]  = useState(true)
  const [offset,   setOffset]   = useState(0)
  const LIMIT = 12

  const fetchPatients = useCallback(async () => {
    setLoading(true)
    try {
      const r = await patientService.list({ limit: LIMIT, offset })
      setPatients(r.data.items)
      setTotal(r.data.total)
    } catch (e) {
      console.error(getErrMsg(e))
    } finally {
      setLoading(false)
    }
  }, [offset])

  useEffect(() => { fetchPatients() }, [fetchPatients])

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 24 }}>
        <h2>Patients</h2>
        <p className="text-muted mt-1">{total} registered patients</p>
      </div>

      {loading ? (
        <Spinner />
      ) : !patients.length ? (
        <div className="empty-state card"><p>No patients registered yet.</p></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p.id}>
                    <td><span style={{ color: 'var(--muted)' }}>#{p.id}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'var(--teal)', color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.78rem', fontWeight: 700, flexShrink: 0,
                        }}>
                          {p.user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{p.user.full_name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>{p.user.email}</td>
                    <td>{p.phone || <span className="text-muted">—</span>}</td>
                    <td>
                      {p.blood_group
                        ? <span className="badge" style={{ background: '#fdecea', color: '#b33' }}>{p.blood_group}</span>
                        : <span className="text-muted">—</span>
                      }
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>{p.date_of_birth || '—'}</td>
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
