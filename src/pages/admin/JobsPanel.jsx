import { Link } from 'react-router-dom'
import { IconEdit, IconList, IconTrash, IconUsers } from './AdminIcons'

export default function JobsPanel({ jobs, submissions, onEdit, onDelete }) {
  return (
    <section className="admin-cms-section">
      <div className="admin-cms-header">
        <div>
          <h2 className="admin-cms-title">Career Openings Management (Cloud CMS)</h2>
          <p className="admin-cms-subtitle">
            Add, edit, or delete live positions stored in the <code>job_postings</code> database table.
          </p>
        </div>
        <div className="admin-cms-header-actions">
          <button
            type="button"
            onClick={() => onEdit(null)}
            className="admin-action-pill admin-action-pill--primary"
          >
            + Add New Job Opening
          </button>
        </div>
      </div>

      <div className="admin-jobs-grid">
        {jobs.map((job, index) => {
          const jobCandidateCount = submissions.filter(
            (s) => s?.type === 'job' && (s?.jobId === job?.id || s?.role === job?.title)
          ).length
          return (
            <div key={job.id} className="admin-job-card">
              <div className="admin-job-card__top">
                <div className="admin-job-card__meta">
                  <span className="admin-job-card__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="admin-job-card__division">{job.division || 'Development Division'}</span>
                </div>
                <span
                  className={`admin-job-card__status admin-job-card__status--${job.status || 'active'}`}
                >
                  {job.status || 'active'}
                </span>
              </div>

              <h3 className="admin-job-card__title">{job.title}</h3>

              <div className="admin-job-card__badges">
                {(job.badges || []).slice(0, 3).map((b, idx) => (
                  <span key={idx} className="admin-job-card__badge-pill">
                    {b}
                  </span>
                ))}
                {(job.badges || []).length > 3 && (
                  <span className="admin-job-card__badge-more">
                    +{(job.badges || []).length - 3} more
                  </span>
                )}
              </div>

              <p className="admin-job-card__comp">
                <strong>Comp:</strong> {job.compensationLead || 'Commission / Retainer'}
              </p>

              <div className="admin-job-card__kpi">
                <span><IconUsers /> {jobCandidateCount} Applicant{jobCandidateCount === 1 ? '' : 's'}</span>
                <span><IconList /> {(job.responsibilities || []).length} Responsibilities</span>
              </div>

              <div className="admin-job-card__actions">
                <button
                  type="button"
                  onClick={() => onEdit(job)}
                  className="admin-action-pill"
                >
                  <IconEdit />
                  <span>Edit Job</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(job)}
                  className="admin-action-pill admin-action-pill--danger"
                >
                  <IconTrash />
                  <span>Delete</span>
                </button>
                <Link
                  to="/careers"
                  target="_blank"
                  className="admin-action-pill admin-action-pill--subtle"
                >
                  <span>View Live ↗</span>
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
