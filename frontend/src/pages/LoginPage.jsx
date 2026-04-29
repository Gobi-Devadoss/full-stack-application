// src/pages/LoginPage.jsx
// Handles both login and registration with role selection

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/authService'
import { getErrMsg } from '../utils/helpers'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [mode, setMode]       = useState('login')   // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [form, setForm]       = useState({
    email: '', password: '', full_name: '', role: 'patient',
  })

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'register') {
        await authService.register(form)
        toast.success('Account created! Please log in.')
        setMode('login')
      } else {
        const res = await authService.login({ email: form.email, password: form.password })
        login(res.data.access_token)
        navigate('/dashboard')
      }
    } catch (err) {
      toast.error(getErrMsg(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 60%, #1a4a5c 100%)',
    }}>
      {/* Left panel — branding */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px 64px',
        color: '#fff',
      }} className="page-enter">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 }}>
          <div style={{
            width: 44, height: 44, background: 'var(--teal)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>MedBook</span>
        </div>

        <h1 style={{ color: '#fff', marginBottom: 16, lineHeight: 1.15 }}>
          Healthcare<br />at your<br /><em style={{ color: 'var(--gold-light)' }}>fingertips</em>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 340, lineHeight: 1.7 }}>
          Book appointments instantly, manage your health records, and connect
          with top specialists — all in one place.
        </p>

        <div style={{ marginTop: 48, display: 'flex', gap: 32 }}>
          {[['500+', 'Doctors'], ['10k+', 'Patients'], ['50k+', 'Appointments']].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--gold-light)' }}>{n}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width: 460, background: '#fff', display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: '48px 48px',
      }}>
        <div style={{ width: '100%', maxWidth: 380 }} className="page-enter">
          <h2 style={{ marginBottom: 6 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-muted mb-3">
            {mode === 'login'
              ? 'Sign in to access your dashboard.'
              : 'Join MedBook as a doctor or patient.'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" placeholder="Dr. / Patient Name"
                  value={form.full_name} onChange={set('full_name')} required />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" placeholder="you@example.com"
                value={form.email} onChange={set('email')} required />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input className="form-control" type="password" placeholder="••••••••"
                value={form.password} onChange={set('password')} required />
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label>I am a</label>
                <select className="form-control" value={form.role} onChange={set('role')}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
            )}

            <button className="btn btn-primary btn-full" type="submit" disabled={loading}
              style={{ marginTop: 8, padding: '13px' }}>
              {loading
                ? <><span className="spin" /> Processing…</>
                : mode === 'login' ? 'Sign In' : 'Create Account'
              }
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <span className="text-muted">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            </span>
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              style={{ background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--teal)', fontWeight: 600, fontFamily: 'var(--font-body)', fontSize: '0.9rem' }}
            >
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </div>

          {/* Demo credentials */}
          <div style={{
            marginTop: 28, padding: '14px 16px',
            background: 'var(--off-white)', borderRadius: 'var(--radius-sm)',
            fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7,
          }}>
            <strong style={{ color: 'var(--navy)' }}>Demo accounts</strong><br />
            Patient: patient@demo.com / password123<br />
            Doctor: doctor@demo.com / password123
          </div>
        </div>
      </div>
    </div>
  )
}
