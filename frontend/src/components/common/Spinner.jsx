// src/components/common/Spinner.jsx
export default function Spinner({ size = 32, color = 'var(--teal)' }) {
  return (
    <div className="flex-center" style={{ padding: '40px 0' }}>
      <div style={{
        width: size, height: size,
        border: `3px solid ${color}22`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
    </div>
  )
}
