// src/services/dataService.js
// All non-auth API calls

import api from './api'

// ── Doctors ──────────────────────────────────────
export const doctorService = {
  list: (params) => api.get('/api/doctors/', { params }),
  get:  (id)     => api.get(`/api/doctors/${id}`),
  update: (id, data) => api.put(`/api/doctors/${id}`, data),
}

// ── Patients ─────────────────────────────────────
export const patientService = {
  list:      (params) => api.get('/api/patients/', { params }),
  myProfile: ()       => api.get('/api/patients/me'),
  updateMe:  (data)   => api.put('/api/patients/me', data),
}

// ── Appointments ─────────────────────────────────
export const appointmentService = {
  list:         (params) => api.get('/api/appointments/', { params }),
  book:         (data)   => api.post('/api/appointments/', data),
  updateStatus: (id, data) => api.patch(`/api/appointments/${id}/status`, data),
}

// ── Files ────────────────────────────────────────
export const fileService = {
  upload:   (formData) => api.post('/api/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  list:     ()       => api.get('/api/files/'),
  download: (id)     => `/api/files/${id}/download`, // use as href
}
