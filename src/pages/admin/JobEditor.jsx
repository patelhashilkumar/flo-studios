import { useEffect, useState } from 'react'

const toForm = (job) => ({
  title: job?.title || '',
  division: job?.division || 'Development Division',
  status: job?.status || 'active',
  badges: job ? (job.badges || []).join(', ') : 'Development Division, Remote, Contract',
  compensationLead: job?.compensationLead || '',
  aboutJob: (job?.aboutJob || []).join('\n\n'),
  responsibilities: (job?.responsibilities || []).map((r) => `${r.title}: ${r.desc}`).join('\n'),
  minimumQualifications: (job?.minimumQualifications || []).join('\n'),
  preferredQualifications: (job?.preferredQualifications || []).join('\n'),
})

/** Add or edit a job opening. `job` is null when adding. */
export default function JobEditor({ job, onSave, onClose }) {
  const [form, setForm] = useState(() => toForm(job))
  const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }))

  // Keep the page behind the dialog still
  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const safeTitle = form.title.trim()
    if (!safeTitle) return

    // Parse responsibilities
    const rawRespLines = form.responsibilities.split('\n').filter((l) => l.trim().length > 0)
    const responsibilities = rawRespLines.map((line, idx) => {
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0) {
        return {
          num: String(idx + 1).padStart(2, '0'),
          title: line.slice(0, colonIdx).trim(),
          desc: line.slice(colonIdx + 1).trim()
        }
      }
      return {
        num: String(idx + 1).padStart(2, '0'),
        title: `Core Responsibility ${idx + 1}`,
        desc: line.trim()
      }
    })

    const minimumQualifications = form.minimumQualifications.split('\n').map((l) => l.trim()).filter(Boolean)
    const preferredQualifications = form.preferredQualifications.split('\n').map((l) => l.trim()).filter(Boolean)
    const aboutJob = form.aboutJob.split('\n\n').map((p) => p.trim()).filter(Boolean)
    const badges = form.badges.split(',').map((b) => b.trim()).filter(Boolean)

    onSave({
      id: job?.id || `job_${Date.now()}`,
      title: safeTitle,
      tabLabel: safeTitle,
      division: form.division || 'Studio',
      status: form.status || 'active',
      badges: badges.length > 0 ? badges : [form.division || 'Studio', 'Remote'],
      aboutJob: aboutJob.length > 0 ? aboutJob : [safeTitle],
      responsibilities,
      compensationLead: form.compensationLead.trim(),
      minimumQualifications,
      preferredQualifications
    })
  }

  return (
    <div
      className="admin-modal-backdrop"
      data-lenis-prevent="true"
      onClick={onClose}
    >
      <div
        className="admin-modal-card"
        data-lenis-prevent="true"
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">
            {job ? 'Edit Job Opening' : 'Add New Job Opening'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="admin-modal-close"
            aria-label="Close dialog"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-form">
          <div className="admin-modal-group">
            <label className="admin-modal-label">Job Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Senior Product Designer"
              value={form.title}
              onChange={set('title')}
              className="admin-modal-input"
            />
          </div>

          <div className="admin-modal-row">
            <div className="admin-modal-group">
              <label className="admin-modal-label">Division</label>
              <input
                type="text"
                placeholder="e.g. Development Division"
                value={form.division}
                onChange={set('division')}
                className="admin-modal-input"
              />
            </div>

            <div className="admin-modal-group">
              <label className="admin-modal-label">Status</label>
              <select
                value={form.status}
                onChange={set('status')}
                className="admin-modal-select"
              >
                <option value="active">Active (Published on /careers)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">Badges (comma separated)</label>
            <input
              type="text"
              placeholder="Development Division, Full-Cycle, Remote, Contract"
              value={form.badges}
              onChange={set('badges')}
              className="admin-modal-input"
            />
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">Compensation Summary</label>
            <input
              type="text"
              placeholder="e.g. 100% commission-based contract position / Monthly Retainer"
              value={form.compensationLead}
              onChange={set('compensationLead')}
              className="admin-modal-input"
            />
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">About the Job (Paragraphs separated by blank line)</label>
            <textarea
              rows={4}
              placeholder="Describe role mission and focus..."
              value={form.aboutJob}
              onChange={set('aboutJob')}
              className="admin-modal-textarea"
            />
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">Responsibilities (One per line, 'Title: Description')</label>
            <textarea
              rows={5}
              placeholder="Prospect List Development: Research and build targeted prospect list..."
              value={form.responsibilities}
              onChange={set('responsibilities')}
              className="admin-modal-textarea"
            />
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">Minimum Qualifications (One per line)</label>
            <textarea
              rows={4}
              placeholder="2-3 years sales experience&#10;Based in North America or Europe"
              value={form.minimumQualifications}
              onChange={set('minimumQualifications')}
              className="admin-modal-textarea"
            />
          </div>

          <div className="admin-modal-group">
            <label className="admin-modal-label">Preferred Qualifications (One per line)</label>
            <textarea
              rows={3}
              placeholder="Agency experience&#10;CRM proficiency"
              value={form.preferredQualifications}
              onChange={set('preferredQualifications')}
              className="admin-modal-textarea"
            />
          </div>

          <div className="admin-modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="admin-action-pill admin-action-pill--subtle"
            >
              Cancel
            </button>
            <button type="submit" className="admin-action-pill admin-action-pill--primary">
              {job ? 'Save Changes to Cloud' : 'Publish Job Opening'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
