import { IconBriefcase, IconFile, IconLock, IconMail, IconStar, IconTrash } from './AdminIcons'
import StatusSelect from './StatusSelect'
import { getSafeExternalUrl, replyLink } from './submissionLinks'

export default function SubmissionCards({ items, resumeLoadingId, onToggleStar, onStatusChange, onViewResume, onDelete }) {
  return (
    <div className="admin-list">
      {items.map((item) => (
        <div key={item.id} className="admin-card">
          {/* Card Header */}
          <div className="admin-card__top">
            <div className="admin-card__identifiers">
              <button
                type="button"
                onClick={() => onToggleStar(item.id)}
                className={`admin-card__star ${item.starred ? 'admin-card__star--active' : ''}`}
                title={item.starred ? 'Unstar' : 'Star for follow up'}
                aria-label={item.starred ? 'Unstar' : 'Star for follow up'}
              >
                <IconStar filled={item.starred} />
              </button>

              <span
                className={`admin-card__type-pill ${
                  item.type === 'job'
                    ? 'admin-card__type-pill--job'
                    : 'admin-card__type-pill--message'
                }`}
              >
                {item.type === 'job' ? <IconBriefcase /> : <IconMail />}
                <span>{item.type === 'job' ? 'Job Application' : 'Client Inquiry'}</span>
              </span>

              <span className="admin-card__date">
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent'}
              </span>
            </div>

            <div className="admin-card__status-ctrl">
              <StatusSelect item={item} onChange={onStatusChange} />
            </div>
          </div>

          {/* Sender Details */}
          <div className="admin-card__body">
            <div className="admin-card__profile">
              <h4 className="admin-card__name">{item.name}</h4>
              <div className="admin-card__contacts">
                <a href={`mailto:${item.email}`} className="admin-card__link">
                  {item.email}
                </a>
                {item.phone && <span className="admin-card__dot-sep">•</span>}
                {item.phone && (
                  <a href={`tel:${item.phone}`} className="admin-card__link">
                    {item.phone}
                  </a>
                )}
              </div>
            </div>

            {/* Metadata Badges */}
            <div className="admin-card__details">
              {item.type === 'job' ? (
                <>
                  <span className="admin-card__tag">Role: {item.role || 'SDR'}</span>
                  {item.region && <span className="admin-card__tag">Region: {item.region}</span>}
                  {item.experience && (
                    <span className="admin-card__tag">Exp: {item.experience}</span>
                  )}
                </>
              ) : (
                <>
                  {item.service && (
                    <span className="admin-card__tag">Service: {item.service}</span>
                  )}
                  {item.budget && (
                    <span className="admin-card__tag">Budget: {item.budget}</span>
                  )}
                </>
              )}
            </div>

            {/* Portfolio / LinkedIn Link */}
            {item.portfolioUrl && (
              <div className="admin-card__portfolio">
                <span className="admin-card__portfolio-label">Profile / Portfolio:</span>
                {getSafeExternalUrl(item.portfolioUrl) ? (
                  <a
                    href={getSafeExternalUrl(item.portfolioUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-card__portfolio-link"
                  >
                    {item.portfolioUrl} ↗
                  </a>
                ) : (
                  <span className="admin-card__portfolio-link" style={{ opacity: 0.65 }}>
                    {item.portfolioUrl} (Unsafe link protocol blocked)
                  </span>
                )}
              </div>
            )}

            {/* Message or Cover Note */}
            <p className="admin-card__text">
              {item.type === 'job' ? item.coverNote : item.message}
            </p>
          </div>

          {/* Actions Footer */}
          <div className="admin-card__footer">
            {/* Secure Resume Download via Private Supabase Storage */}
            {item.resumePath ? (
              <button
                type="button"
                onClick={() => onViewResume(item.resumePath, item.resumeName, item.id)}
                className="admin-resume-download-btn"
                title="Open private candidate resume from Supabase Storage"
                disabled={resumeLoadingId === item.id}
              >
                <IconLock />
                <span>
                  {resumeLoadingId === item.id ? 'Generating Secure Link...' : `View Private Resume (${item.resumeName || 'Document'})`}
                </span>
              </button>
            ) : item.resumeName ? (
              <span className="admin-resume-warning" title="Document metadata saved">
                <IconFile />
                <span>{item.resumeName}</span>
              </span>
            ) : null}

            <div className="admin-card__footer-actions">
              <a
                href={replyLink(item)}
                className="admin-card__action-btn"
              >
                <IconMail />
                <span>Reply</span>
              </a>
              <button
                type="button"
                onClick={() => onDelete(item.id, item.name)}
                className="admin-card__action-btn admin-card__action-btn--delete"
              >
                <IconTrash />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
