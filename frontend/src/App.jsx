// src/App.jsx
// Root component: sets up auth context, WS context, and all routes

import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { WsProvider }   from './context/WsContext'

import ProtectedRoute       from './components/common/ProtectedRoute'
import AppLayout            from './components/layout/AppLayout'

import LoginPage            from './pages/LoginPage'
import DashboardPage        from './pages/DashboardPage'
import DoctorsPage          from './pages/DoctorsPage'
import PatientsPage         from './pages/PatientsPage'
import AppointmentsPage     from './pages/AppointmentsPage'
import BookAppointmentPage  from './pages/BookAppointmentPage'
import FilesPage            from './pages/FilesPage'

export default function App() {
  return (
    <AuthProvider>
      <WsProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/"      element={<Navigate to="/dashboard" replace />} />

          {/* Protected — all roles */}
          <Route element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route path="/dashboard"    element={<DashboardPage />} />
            <Route path="/doctors"      element={<DoctorsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />

            {/* Patient only */}
            <Route path="/book" element={
              <ProtectedRoute roles={['patient']}>
                <BookAppointmentPage />
              </ProtectedRoute>
            } />
            <Route path="/files" element={
              <ProtectedRoute roles={['patient']}>
                <FilesPage />
              </ProtectedRoute>
            } />

            {/* Doctor / admin only */}
            <Route path="/patients" element={
              <ProtectedRoute roles={['doctor', 'admin']}>
                <PatientsPage />
              </ProtectedRoute>
            } />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </WsProvider>
    </AuthProvider>
  )
}
