import { useState, useEffect, useMemo, useRef } from 'react'
import { isSupabaseConfigured } from '../lib/supabaseConfig'
import {
  deleteJob,
  deleteSubmission,
  getAdminSession,
  getJobs,
  getResumeSignedUrl,
  getSubmissions,
  isAuthorizedAdminUser,
  onAuthChange,
  saveJob,
  signOutAdmin,
  updateSubmission
} from '../services/supabaseService'
import SEO from '../components/SEO'
import { IconDownload, IconInbox, IconLock, IconRefresh } from './admin/AdminIcons'
import AdminLogin from './admin/AdminLogin'
import AdminToolbar from './admin/AdminToolbar'
import { downloadSubmissions } from './admin/exportSubmissions'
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
  const [notice, setNotice] = useState(null) // { text, failed }
  const noticeTimer = useRef(null)

  // Failures stay on screen until the next action; confirmations fade after a few seconds
  const notify = (text, failed = false) => {
    clearTimeout(noticeTimer.current)
    setNotice({ text, failed })
    if (!failed) noticeTimer.current = setTimeout(() => setNotice(null), 4000)
  }

  // Runs one database action. The page only changes after the database has confirmed it
  const attempt = async (what, action) => {
    try {
      await action()
      return true
    } catch (err) {
      console.error(`Could not ${what}:`, err)
      notify(`Could not ${what}. ${err?.message || 'Check your connection and try again.'}`, true)
      return false
    }
  }

  // Initialize auth check & data (strictly requires an authorized Supabase Auth session)
  useEffect(() => {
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
    Promise.all([getSubmissions(), getJobs()]).then(([entries, postings]) => {
      if (!active) return
      setSubmissions(entries)
      setJobs(postings)
    }).catch((err) => {
      console.error('Could not load the admin data:', err)
      if (active) setNotice({ text: `Could not load your data. ${err?.message || ''}`, failed: true })
    })
    return () => { active = false }
  }, [adminId])

  const handleRefresh = () => attempt('refresh', async () => {
    const [entries, postings] = await Promise.all([getSubmissions(), getJobs()])
    setSubmissions(entries)
    setJobs(postings)
    notify(`Up to date: ${entries.length} submission${entries.length === 1 ? '' : 's'}, ${postings.length} job opening${postings.length === 1 ? '' : 's'}`)
  })

  const handleLock = () => attempt('sign out', async () => {
    const { error } = await signOutAdmin()
    if (error) throw error
    setUnlocked(false)
    setAdminUser(null)
    setSubmissions([])
    setJobs([])
  })

  const changeSubmission = (item, changes) => attempt('save that change', async () => {
    await updateSubmission(item, changes)
    setSubmissions((current) => current.map((entry) => (entry.id === item.id ? { ...entry, ...changes } : entry)))
  })

  const handleDelete = (item) => {
    if (!window.confirm(`Are you sure you want to delete the submission from ${item.name}?`)) return
    attempt('delete that submission', async () => {
      await deleteSubmission(item)
      setSubmissions((current) => current.filter((entry) => entry.id !== item.id))
      notify(`Deleted the submission from ${item.name}`)
    })
  }

  const handleViewResume = async (item) => {
    setResumeLoadingId(item.id)
    await attempt('open that resume', async () => {
      window.open(await getResumeSignedUrl(item.resumePath), '_blank', 'noopener,noreferrer')
    })
    setResumeLoadingId(null)
  }

  // ── Job openings ──
  const handleSaveJob = (changes) => attempt('save that job', async () => {
    const nextOrder = Math.max(0, ...jobs.map((job) => job.displayOrder || 0)) + 1
    await saveJob(changes, editor.job, nextOrder)
    notify(editor.job ? 'Job updated' : 'New job created and published')
    setEditor(null)
    setJobs(await getJobs())
  })

  const handleDeleteJob = (job) => {
    if (!window.confirm(`Are you sure you want to delete the job listing "${job.title}"? This will remove it from the database and Careers page.`)) return
    attempt('delete that job', async () => {
      await deleteJob(job.id)
      setJobs((current) => current.filter((entry) => entry.id !== job.id))
      notify(`Deleted job "${job.title}"`)
    })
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
  const totalCount = submissions.length
  const activeJobsCount = jobs.filter((j) => j.status === 'active').length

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
    onToggleStar: (item) => changeSubmission(item, { starred: !item.starred }),
    onStatusChange: (item, status) => changeSubmission(item, { status }),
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
            <span className="admin-header__status admin-header__status--cloud">SUPABASE CLOUD SYNC</span>
          </div>

          <div className="admin-header__actions">
            <button
              type="button"
              onClick={handleRefresh}
              className="admin-action-pill"
              title="Refresh latest data from Supabase Cloud"
            >
              <IconRefresh />
              <span>Refresh Cloud</span>
            </button>
            <button type="button" onClick={() => downloadSubmissions(submissions, 'csv')} className="admin-action-pill" title="Export as CSV">
              <IconDownload />
              <span>Export CSV</span>
            </button>
            <button type="button" onClick={() => downloadSubmissions(submissions, 'json')} className="admin-action-pill" title="Export as JSON">
              <IconDownload />
              <span>Export JSON</span>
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
        {notice && (
          <div className={`admin-notice-toast ${notice.failed ? 'admin-notice-toast--failed' : ''}`} role={notice.failed ? 'alert' : 'status'}>
            <span>{notice.text}</span>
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
          counts={{ total: totalCount, messages: messageCount, applications: jobCount, starred: starredCount, jobs: jobs.length }}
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
          <JobsPanel jobs={jobs} submissions={submissions} onEdit={(job) => setEditor({ job })} onDelete={handleDeleteJob} />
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
