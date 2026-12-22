import { IconBriefcase, IconLock, IconMail, IconStar, IconTrash } from './AdminIcons'
import StatusSelect from './StatusSelect'
import { getSafeExternalUrl, replyLink } from './submissionLinks'

export default function SubmissionsTable({ items, resumeLoadingId, onToggleStar, onStatusChange, onViewResume, onDelete }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th style={{ width: 44 }} aria-label="Starred status"></th>
            <th style={{ width: 140 }}>Type</th>
            <th>Sender</th>
            <th>Role / Scope</th>
            <th style={{ width: 130 }}>Date</th>
            <th style={{ width: 140 }}>Status</th>
            <th style={{ width: 110, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <button
                  type="button"
                  onClick={() => onToggleStar(item.id)}
                  className={`admin-card__star ${item.starred ? 'admin-card__star--active' : ''}`}
                  title={item.starred ? 'Unstar' : 'Star for follow up'}
                  aria-label={item.starred ? 'Unstar' : 'Star'}
                >
                  <IconStar filled={item.starred} />
                </button>
              </td>
              <td>
                <span
                  className={`admin-card__type-pill ${
                    item.type === 'job'
                      ? 'admin-card__type-pill--job'
                      : 'admin-card__type-pill--message'
                  }`}
                >
                  {item.type === 'job' ? <IconBriefcase /> : <IconMail />}
                  <span>{item.type === 'job' ? 'Application' : 'Inquiry'}</span>
                </span>
              </td>
              <td>
                <div className="admin-table__name">{item.name}</div>
                <div className="admin-table__meta">
                  <a href={`mailto:${item.email}`}>{item.email}</a>
                  {item.phone && <span> • {item.phone}</span>}
                </div>
              </td>
              <td>
                <div className="admin-table__name">
                  {item.type === 'job' ? (item.role || 'Career Opening') : (item.service || 'Client Scope')}
                </div>
                {item.resumePath ? (
                  <button
                    type="button"
                    onClick={() => onViewResume(item.resumePath, item.resumeName, item.id)}
                    className="admin-table__resume-btn"
                    title="Open candidate resume"
                    disabled={resumeLoadingId === item.id}
                  >
                    <IconLock />
                    <span>{resumeLoadingId === item.id ? 'Loading...' : (item.resumeName || 'View Resume')}</span>
                  </button>
                ) : item.portfolioUrl ? (
                  <div className="admin-table__meta">
                    <a href={getSafeExternalUrl(item.portfolioUrl) || '#'} target="_blank" rel="noopener noreferrer">
                      Portfolio ↗
                    </a>
                  </div>
                ) : null}
              </td>
              <td className="admin-table__meta">
                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}
              </td>
              <td>
                <StatusSelect item={item} onChange={onStatusChange} />
              </td>
              <td style={{ textAlign: 'right' }}>
                <div className="admin-table__actions">
                  <a
                    href={replyLink(item)}
                    className="admin-action-pill admin-action-pill--subtle"
                    title="Reply via email"
                    aria-label="Reply via email"
                  >
                    <IconMail />
                  </a>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id, item.name)}
                    className="admin-action-pill admin-action-pill--danger"
                    title="Delete submission"
                    aria-label="Delete submission"
                  >
                    <IconTrash />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
