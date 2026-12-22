import { INQUIRY_STATUSES, JOB_APPLICATION_STATUSES } from '../../services/supabaseService'

export default function StatusSelect({ item, onChange }) {
  const statuses = item.type === 'job' ? JOB_APPLICATION_STATUSES : INQUIRY_STATUSES
  return (
    <select
      value={item.status}
      onChange={(e) => onChange(item.id, e.target.value)}
      className={`admin-card__status-pill admin-card__status-pill--${item.status}`}
    >
      {statuses.map((status) => (
        <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
      ))}
    </select>
  )
}
