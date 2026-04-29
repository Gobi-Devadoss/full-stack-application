// src/components/common/StatusBadge.jsx
import { capitalize } from '../../utils/helpers'

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`}>
      {capitalize(status)}
    </span>
  )
}
