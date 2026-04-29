// src/components/common/Pagination.jsx

export default function Pagination({ total, limit, offset, onPageChange }) {
  const totalPages = Math.ceil(total / limit)
  const currentPage = Math.floor(offset / limit) + 1

  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="pagination">
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange((currentPage - 2) * limit)}
      >← Prev</button>

      {pages.map(p => (
        <button
          key={p}
          className={p === currentPage ? 'active' : ''}
          onClick={() => onPageChange((p - 1) * limit)}
        >{p}</button>
      ))}

      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage * limit)}
      >Next →</button>
    </div>
  )
}
