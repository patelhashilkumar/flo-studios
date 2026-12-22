import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  getSubmissions,
  loadSubmissionsFromCloud,
  updateSubmissionStatus,
  toggleStar,
  deleteSubmission,
  exportToCSV,
  exportToJSON,
  seedSampleData,
  logout,
  getJobs,
  loadJobsFromCloud,
  saveJob,
  deleteJob,
  isSupabaseConfigured,
  getResumeSignedUrl
} from '../services/adminStorage'
import {
  signOutAdmin,
  getAdminSession,
  onAuthChange,
  isAuthorizedAdminUser
} from '../services/supabaseService'
import SEO from '../components/SEO'
import { IconRefresh, IconDownload, IconTrash, IconLock, IconBriefcase, IconMail, IconUsers, IconList, IconEdit, IconStar, IconFile, IconGrid, IconTable, IconInbox } from './admin/AdminIcons'
import AdminLogin from './admin/AdminLogin'
import JobEditor from './admin/JobEditor'
import './AdminPage.css'

function getSafeExternalUrl(url) {
  if (!url || typeof url !== 'string') return null
  const clean = url.trim()
  if (/^(javascript|data|vbscript|file):/i.test(clean)) return null
  if (/^https?:\/\//i.test(clean)) return clean
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(clean)) return `https://${clean}`
  return null
}

// ── Crisp SVG Line Icons (No Emojis) ──
export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false)
  const [adminUser, setAdminUser] = useState(null)
  const [resumeLoadingId, setResumeLoadingId] = useState(null)

  const [submissions, setSubmissions] = useState([])
  const [jobs, setJobs] = useState([])
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'message' | 'job' | 'starred' | 'cms'
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'table'
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Job CMS Modal State
  const [editor, setEditor] = useState(null) // { job } while editing, { job: null } while adding
  const [cmsNotice, setCmsNotice] = useState('')

  // Initialize auth check & data (strictly requires an authorized Supabase Auth session)
  useEffect(() => {
    logout() // Purge any legacy localStorage auth tokens

    let active = true
    let receivedAuthEvent = false
    const applySession = (user) => {
      const authorized = Boolean(user && isAuthorizedAdminUser(user))
      setUnlocked(authorized)
      setAdminUser(authorized ? user : null)
      if (!authorized) {
        setSubmissions([])
        setJobs([])
      }
    }

    if (isSupabaseConfigured()) {
      getAdminSession().then(({ session, user }) => {
        if (active && !receivedAuthEvent) applySession(session ? user : null)
      })
    }
    const { data: authListener } = onAuthChange((_event, session) => {
      receivedAuthEvent = true
      if (active) applySession(session?.user)
    })

    return () => {
      active = false
      if (authListener?.subscription?.unsubscribe) {
        authListener.subscription.unsubscribe()
      }
    }
  }, [])

  // Session restoration, sign-in and token refresh can all report the same user.
  const adminId = adminUser?.id
  useEffect(() => {
    if (!adminId) return
    let active = true
    Promise.all([loadSubmissionsFromCloud(), loadJobsFromCloud()]).then(([entries, postings]) => {
      if (!active) return
      setSubmissions(Array.isArray(entries) ? entries : [])
      setJobs(Array.isArray(postings) ? postings : [])
    })
    return () => { active = false }
  }, [adminId])

  // Listen to live storage mutations only while unlocked
  useEffect(() => {
    if (!unlocked) return
    const handleStorageUpdate = () => {
      setSubmissions(getSubmissions())
      setJobs(getJobs())
    }
    window.addEventListener('flo-storage-update', handleStorageUpdate)
    return () => window.removeEventListener('flo-storage-update', handleStorageUpdate)
  }, [unlocked])

  const handleLock = async () => {
    await signOutAdmin()
    logout()
    setUnlocked(false)
    setAdminUser(null)
    setSubmissions([])
  }


  const handleStatusChange = (id, newStatus) => {
    updateSubmissionStatus(id, newStatus)
    setSubmissions(getSubmissions())
  }

  const handleToggleStar = (id) => {
    toggleStar(id)
    setSubmissions(getSubmissions())
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete the submission from ${name}?`)) {
      deleteSubmission(id)
      setSubmissions(getSubmissions())
    }
  }

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to clear all submissions from storage?')) {
      seedSampleData()
      setSubmissions(getSubmissions())
    }
  }

  const handleViewResume = async (resumePath, resumeName, id) => {
    if (!resumePath) return
    setResumeLoadingId(id)
    try {
      const signedUrl = await getResumeSignedUrl(resumePath, 3600)
      if (signedUrl) {
        window.open(signedUrl, '_blank', 'noopener,noreferrer')
      } else {
        alert('Could not generate private signed download link. Verify you are logged into Supabase.')
      }
    } catch (err) {
      console.error('Failed opening signed resume link:', err)
      alert('Error accessing private resume document.')
    } finally {
      setResumeLoadingId(null)
    }
  }

  // ── Job CMS Handlers ──
  const handleSaveJob = async (job) => {
    const success = await saveJob(job)
    if (success) {
      setJobs(getJobs())
      setCmsNotice(editor.job ? 'Job updated in Supabase cloud' : 'New job created and published')
      setTimeout(() => setCmsNotice(''), 4000)
      setEditor(null)
    }
  }

  const handleDeleteJob = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete the job listing "${title}"? This will remove it from the database and Careers page.`)) {
      await deleteJob(id)
      setJobs(getJobs())
      setCmsNotice(`Deleted job "${title}"`)
      setTimeout(() => setCmsNotice(''), 4000)
    }
  }

  // Filtered dataset for Inquiries
  const filteredSubmissions = useMemo(() => {
    const query = searchQuery.trim() ? searchQuery.toLowerCase() : ''
    return submissions.filter(item => {
      if (activeTab === 'message' && item.type !== 'message') return false
      if (activeTab === 'job' && item.type !== 'job') return false
      if (activeTab === 'starred' && !item.starred) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (!query) return true
      return [item.name, item.email, item.role, item.service, item.message || item.coverNote]
        .some(value => value?.toLowerCase().includes(query))
    })
  }, [submissions, activeTab, statusFilter, searchQuery])

  const { messageCount, jobCount, newCount, starredCount } = useMemo(() => {
    const counts = { messageCount: 0, jobCount: 0, newCount: 0, starredCount: 0 }
    for (const item of submissions) {
      if (item?.type === 'message') counts.messageCount++
      if (item?.type === 'job') counts.jobCount++
      if (item?.status === 'new') counts.newCount++
      if (item?.starred) counts.starredCount++
    }
    return counts
  }, [submissions])
  const safeJobs = Array.isArray(jobs) ? jobs : []
  const totalCount = submissions.length
  const activeJobsCount = safeJobs.filter((j) => j?.status === 'active').length

  /* ═══════════════════════════════════════════════════
     VIEW 1: AUTHENTICATION LOCK SCREEN
     ═══════════════════════════════════════════════════ */
  if (!unlocked) {
    return (
      <AdminLogin
        onSignedIn={(user) => {
          setUnlocked(true)
          setAdminUser(user)
        }}
      />
    )
  }

  /* ═══════════════════════════════════════════════════
     VIEW 2: UNLOCKED ADMIN DASHBOARD
     ═══════════════════════════════════════════════════ */
  return (
    <main className="admin-page">
      <SEO title="Studio Admin, Flo Studios" description="Restricted studio administrative portal." noindex={true} />
      <div className="container">
        {/* Top Header Bar */}
        <header className="admin-header">
          <div className="admin-header__brand">
            <div className="admin-header__logo">
              <span className="admin-header__title">FLO STUDIOS INTAKE</span>
            </div>
            <span
              className={`admin-header__status ${
                isSupabaseConfigured() ? 'admin-header__status--cloud' : 'admin-header__status--local'
              }`}
            >
              {isSupabaseConfigured() ? 'SUPABASE CLOUD SYNC' : 'LOCAL PREVIEW MODE'}
            </span>
          </div>

          <div className="admin-header__actions">
            <button
              type="button"
              onClick={async () => {
                const [s, j] = await Promise.all([loadSubmissionsFromCloud(), loadJobsFromCloud()])
                setSubmissions(s)
                setJobs(j)
                setCmsNotice(`Cloud sync complete: ${s.length} submission${s.length === 1 ? '' : 's'}, ${j.length} job opening${j.length === 1 ? '' : 's'}`)
                setTimeout(() => setCmsNotice(''), 4000)
              }}
              className="admin-action-pill"
              title="Refresh latest data from Supabase Cloud"
            >
              <IconRefresh />
              <span>Refresh Cloud</span>
            </button>
            <button type="button" onClick={exportToCSV} className="admin-action-pill" title="Export as CSV">
              <IconDownload />
              <span>Export CSV</span>
            </button>
            <button type="button" onClick={exportToJSON} className="admin-action-pill" title="Export as JSON">
              <IconDownload />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleResetData}
              disabled={totalCount === 0}
              className="admin-action-pill admin-action-pill--danger"
              title="Clear all stored submissions"
            >
              <IconTrash />
              <span>Clear Data</span>
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="admin-action-pill admin-action-pill--subtle"
              title="Lock Admin Portal"
            >
              <IconLock />
              <span>Sign Out {adminUser?.email ? `(${adminUser.email})` : ''}</span>
            </button>
          </div>
        </header>

        {/* Global Notice Toast */}
        {cmsNotice && (
          <div className="admin-notice-toast">
            <span>{cmsNotice}</span>
          </div>
        )}

        {/* KPI Metric Summary Strip */}
        <section className="admin-kpis">
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Total Inquiries</span>
            <span className="admin-kpi-card__val">{totalCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Client Messages</span>
            <span className="admin-kpi-card__val">{messageCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Job Candidates</span>
            <span className="admin-kpi-card__val">{jobCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Active Job Openings</span>
            <span className="admin-kpi-card__val admin-kpi-card__val--accent">{activeJobsCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Unreviewed (New)</span>
            <span className="admin-kpi-card__val admin-kpi-card__val--new">{newCount}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">Starred for Follow-Up</span>
            <span className="admin-kpi-card__val admin-kpi-card__val--starred">{starredCount}</span>
          </div>
        </section>

        {/* Controls Toolbar: Tabs, Search, & Status Filters */}
        <section className="admin-controls">
          <div className="admin-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`admin-tab ${activeTab === 'all' ? 'admin-tab--active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Inquiries <span className="admin-tab__count">{totalCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'message'}
              className={`admin-tab ${activeTab === 'message' ? 'admin-tab--active' : ''}`}
              onClick={() => setActiveTab('message')}
            >
              Client Messages <span className="admin-tab__count">{messageCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'job'}
              className={`admin-tab ${activeTab === 'job' ? 'admin-tab--active' : ''}`}
              onClick={() => setActiveTab('job')}
            >
              Job Applications <span className="admin-tab__count">{jobCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'starred'}
              className={`admin-tab ${activeTab === 'starred' ? 'admin-tab--active' : ''}`}
              onClick={() => setActiveTab('starred')}
            >
              Starred <span className="admin-tab__count">{starredCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cms'}
              className={`admin-tab admin-tab--cms ${activeTab === 'cms' ? 'admin-tab--active' : ''}`}
              onClick={() => setActiveTab('cms')}
            >
              <IconBriefcase />
              <span>Manage Jobs</span> <span className="admin-tab__count">{jobs.length}</span>
            </button>
          </div>

          {activeTab !== 'cms' && (
            <div className="admin-filters">
              <div className="admin-search-wrap">
                <input
                  type="text"
                  placeholder="Search by name, email, service..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-search-input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="admin-search-clear"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="admin-status-select"
              >
                <option value="all">All Workflow Statuses</option>
                <option value="new">New / Unread</option>
                {activeTab !== 'job' && (
                  <>
                    <option value="reviewed">Reviewed (Inquiries)</option>
                    <option value="contacted">Contacted (Inquiries)</option>
                  </>
                )}
                {activeTab !== 'message' && (
                  <>
                    <option value="reviewing">Reviewing (Candidates)</option>
                    <option value="interviewing">Interviewing (Candidates)</option>
                    <option value="offer">Offer (Candidates)</option>
                    <option value="rejected">Rejected (Candidates)</option>
                  </>
                )}
                <option value="archived">Archived</option>
              </select>

              <div className="admin-view-toggle" role="group" aria-label="View format">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`admin-view-toggle__btn ${viewMode === 'cards' ? 'admin-view-toggle__btn--active' : ''}`}
                  title="Detailed cards view"
                  aria-pressed={viewMode === 'cards'}
                >
                  <IconGrid />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`admin-view-toggle__btn ${viewMode === 'table' ? 'admin-view-toggle__btn--active' : ''}`}
                  title="Dense table view"
                  aria-pressed={viewMode === 'table'}
                >
                  <IconTable />
                  <span>Table</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ── VIEW A: MANAGE JOBS (CMS) ── */}
        {activeTab === 'cms' ? (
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
                  onClick={() => setEditor({ job: null })}
                  className="admin-action-pill admin-action-pill--primary"
                >
                  + Add New Job Opening
                </button>
              </div>
            </div>

            <div className="admin-jobs-grid">
              {safeJobs.map((job) => {
                const jobCandidateCount = submissions.filter(
                  (s) => s?.type === 'job' && (s?.jobId === job?.id || s?.role === job?.title)
                ).length
                return (
                  <div key={job.id} className="admin-job-card">
                    <div className="admin-job-card__top">
                      <div className="admin-job-card__meta">
                        <span className="admin-job-card__index">{job.tabNumber || '01'}</span>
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
                        onClick={() => setEditor({ job: job })}
                        className="admin-action-pill"
                      >
                        <IconEdit />
                        <span>Edit Job</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id, job.title)}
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
        ) : (
          /* ── VIEW B: SUBMISSIONS FEED ── */
          <section className="admin-feed">
            {filteredSubmissions.length === 0 ? (
              <div className="admin-empty">
                <span className="admin-empty__icon"><IconInbox /></span>
                <h3 className="admin-empty__title">No Submissions Found</h3>
                <p className="admin-empty__desc">
                  {searchQuery
                    ? `No inquiries match "${searchQuery}". Try clearing search filters.`
                    : 'No submissions in this category yet. Inquiries from /contact and applications from /careers will appear here.'}
                </p>
                {(searchQuery || statusFilter !== 'all' || activeTab !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setStatusFilter('all')
                      setActiveTab('all')
                    }}
                    className="admin-empty__btn"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            ) : viewMode === 'table' ? (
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
                    {filteredSubmissions.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleToggleStar(item.id)}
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
                              onClick={() => handleViewResume(item.resumePath, item.resumeName, item.id)}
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
                          <select
                            value={item.status}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            className={`admin-card__status-pill admin-card__status-pill--${item.status}`}
                          >
                            {item.type === 'job' ? (
                              <>
                                <option value="new">New</option>
                                <option value="reviewing">Reviewing</option>
                                <option value="interviewing">Interviewing</option>
                                <option value="offer">Offer</option>
                                <option value="rejected">Rejected</option>
                                <option value="archived">Archived</option>
                              </>
                            ) : (
                              <>
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="contacted">Contacted</option>
                                <option value="archived">Archived</option>
                              </>
                            )}
                          </select>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="admin-table__actions">
                            <a
                              href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
                                item.type === 'job'
                                  ? `Flo Studios Application - ${item.role}`
                                  : `Flo Studios Inquiry - Project Scope`
                              )}`}
                              className="admin-action-pill admin-action-pill--subtle"
                              title="Reply via email"
                              aria-label="Reply via email"
                            >
                              <IconMail />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id, item.name)}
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
            ) : (
              <div className="admin-list">
                {filteredSubmissions.map((item) => (
                  <div key={item.id} className="admin-card">
                    {/* Card Header */}
                    <div className="admin-card__top">
                      <div className="admin-card__identifiers">
                        <button
                          type="button"
                          onClick={() => handleToggleStar(item.id)}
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
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          className={`admin-card__status-pill admin-card__status-pill--${item.status}`}
                        >
                          {item.type === 'job' ? (
                            <>
                              <option value="new">New</option>
                              <option value="reviewing">Reviewing</option>
                              <option value="interviewing">Interviewing</option>
                              <option value="offer">Offer</option>
                              <option value="rejected">Rejected</option>
                              <option value="archived">Archived</option>
                            </>
                          ) : (
                            <>
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="contacted">Contacted</option>
                              <option value="archived">Archived</option>
                            </>
                          )}
                        </select>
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
                          onClick={() => handleViewResume(item.resumePath, item.resumeName, item.id)}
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
                          href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
                            item.type === 'job'
                              ? `Flo Studios Application - ${item.role}`
                              : `Flo Studios Inquiry - Project Scope`
                          )}`}
                          className="admin-card__action-btn"
                        >
                          <IconMail />
                          <span>Reply</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.name)}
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
            )}
          </section>
        )}

        {/* ── MODAL: ADD / EDIT JOB OPENING ── */}
        {editor && <JobEditor job={editor.job} onSave={handleSaveJob} onClose={() => setEditor(null)} />}
      </div>
    </main>
  )
}
