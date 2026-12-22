import { useState, useEffect, useMemo } from 'react'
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
import { IconDownload, IconInbox, IconLock, IconRefresh, IconTrash } from './admin/AdminIcons'
import AdminLogin from './admin/AdminLogin'
import AdminToolbar from './admin/AdminToolbar'
import JobEditor from './admin/JobEditor'
import JobsPanel from './admin/JobsPanel'
import SubmissionCards from './admin/SubmissionCards'
import SubmissionsTable from './admin/SubmissionsTable'
import './AdminPage.css'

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

  const feed = {
    items: filteredSubmissions,
    resumeLoadingId,
    onToggleStar: handleToggleStar,
    onStatusChange: handleStatusChange,
    onViewResume: handleViewResume,
    onDelete: handleDelete,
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
        <AdminToolbar
          counts={{ total: totalCount, messages: messageCount, applications: jobCount, starred: starredCount, jobs: safeJobs.length }}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

        {/* ── VIEW A: MANAGE JOBS (CMS) ── */}
        {activeTab === 'cms' ? (
          <JobsPanel jobs={safeJobs} submissions={submissions} onEdit={(job) => setEditor({ job })} onDelete={handleDeleteJob} />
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
              <SubmissionsTable {...feed} />
            ) : (
              <SubmissionCards {...feed} />
            )}
          </section>
        )}

        {/* ── MODAL: ADD / EDIT JOB OPENING ── */}
        {editor && <JobEditor job={editor.job} onSave={handleSaveJob} onClose={() => setEditor(null)} />}
      </div>
    </main>
  )
}
