// src/pages/FilesPage.jsx

import { useEffect, useState, useRef } from 'react'
import toast from 'react-hot-toast'
import { fileService } from '../services/dataService'
import { fmtDate, getErrMsg } from '../utils/helpers'
import Spinner from '../components/common/Spinner'

export default function FilesPage() {
  const [files,     setFiles]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragOver,  setDragOver]  = useState(false)
  const inputRef = useRef(null)

  async function fetchFiles() {
    setLoading(true)
    try {
      const r = await fileService.list()
      setFiles(r.data)
    } catch (e) {
      console.error(getErrMsg(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchFiles() }, [])

  async function handleUpload(file) {
    if (!file) return
    const allowed = ['application/pdf','image/jpeg','image/png','image/gif',
      'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) {
      toast.error('Unsupported file type. Use PDF, image, or Word doc.')
      return
    }
    const fd = new FormData()
    fd.append('file', file)
    setUploading(true)
    try {
      await fileService.upload(fd)
      toast.success('File uploaded successfully!')
      fetchFiles()
    } catch (e) {
      toast.error(getErrMsg(e))
    } finally {
      setUploading(false)
    }
  }

  function onInputChange(e) { handleUpload(e.target.files[0]) }
  function onDrop(e) {
    e.preventDefault(); setDragOver(false)
    handleUpload(e.dataTransfer.files[0])
  }

  const fileIcon = (ct) => {
    if (!ct) return '📄'
    if (ct.includes('pdf'))   return '📕'
    if (ct.includes('image')) return '🖼️'
    if (ct.includes('word'))  return '📘'
    return '📄'
  }

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 24 }}>
        <h2>My Medical Reports</h2>
        <p className="text-muted mt-1">Upload and manage your health documents securely.</p>
      </div>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        style={{
          border: `2px dashed ${dragOver ? 'var(--teal)' : '#d6e0ea'}`,
          borderRadius: 'var(--radius)',
          padding: '40px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragOver ? 'rgba(10,143,122,0.04)' : '#fff',
          transition: 'all 0.2s',
          marginBottom: 28,
        }}
      >
        <input ref={inputRef} type="file" hidden onChange={onInputChange}
          accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx" />

        {uploading ? (
          <><div className="spin" style={{ margin: '0 auto 12px', borderColor: 'var(--teal)22', borderTopColor: 'var(--teal)' }} />
          <p style={{ color: 'var(--teal)' }}>Uploading…</p></>
        ) : (
          <>
            <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>☁️</div>
            <p style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: 4 }}>
              Drop file here, or click to browse
            </p>
            <p className="text-muted" style={{ fontSize: '0.82rem' }}>
              Supports PDF, JPEG, PNG, GIF, DOC, DOCX · Max 10 MB
            </p>
          </>
        )}
      </div>

      {/* Files list */}
      {loading ? <Spinner /> : !files.length ? (
        <div className="empty-state card">
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📂</div>
          <p>No files uploaded yet.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--off-white)' }}>
            <strong style={{ fontSize: '0.9rem' }}>{files.length} file{files.length > 1 ? 's' : ''}</strong>
          </div>
          {files.map((f, i) => (
            <div key={f.id} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 20px',
              borderBottom: i < files.length - 1 ? '1px solid var(--off-white)' : 'none',
            }}>
              <span style={{ fontSize: '1.6rem' }}>{fileIcon(f.content_type)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: '0.9rem', overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {f.original_filename}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
                  Uploaded {fmtDate(f.uploaded_at)}
                </div>
              </div>
              <a
                href={fileService.download(f.id)}
                target="_blank" rel="noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ flexShrink: 0 }}
              >
                ↓ Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
