/**
 * ══════════════════════════════════════════════════════════════
 * FLO STUDIOS — SUPABASE FULL-STACK SERVICE LAYER
 * Production CRUD for Inquiries, Job Applications, Resumes, & CMS
 * ══════════════════════════════════════════════════════════════
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import { INITIAL_JOB_POSTINGS } from '../data/jobPostings.js'
import { mapJobFromDB } from './jobsFeed.js'

let clientOverride = undefined

/**
 * Test hook to inject a mock Supabase client in automated tests
 */
export function __setSupabaseClientForTests(mockClient) {
  clientOverride = mockClient
}

function getClient() {
  return clientOverride !== undefined ? clientOverride : supabase
}

function isClientReady() {
  if (clientOverride !== undefined) return Boolean(clientOverride)
  return isSupabaseConfigured() && Boolean(supabase)
}

// The one account allowed into /admin. The database enforces the same rule in is_studio_admin()
const STUDIO_ADMIN_EMAIL = 'hashilisbest@gmail.com'
export const INQUIRY_STATUSES = ['new', 'reviewed', 'contacted', 'archived']
export const JOB_APPLICATION_STATUSES = [
  'new',
  'reviewing',
  'interviewing',
  'offer',
  'rejected',
  'archived'
]

/* ─────────────────────────────────────────────────────────────
   1. AUTHENTICATION & AUTHORIZATION (ADMIN)
   ───────────────────────────────────────────────────────────── */

/**
 * Verifies whether an authenticated Supabase user has studio admin authorization.
 * Needs both the studio address and the role in app_metadata, which users cannot edit themselves.
 */
export function isAuthorizedAdminUser(user) {
  if (!user || typeof user !== 'object' || typeof user.id !== 'string' || !user.id.trim()) {
    return false
  }
  if (user.is_anonymous === true) {
    return false
  }
  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : ''
  return email === STUDIO_ADMIN_EMAIL && user.app_metadata?.role === 'studio_admin'
}

// Every admin function below throws when it fails, so the admin page can never report a false success
async function adminClient() {
  const { session } = await getAdminSession()
  if (!session) throw new Error('Your admin session has ended. Please sign in again.')
  return getClient()
}

function publicClient() {
  const client = getClient()
  if (!isClientReady() || !client) throw new Error('This form is not connected to the database yet. Please email us instead.')
  return client
}

function check({ data, error }) {
  if (error) throw error
  return data
}

/**
 * Sign in admin user with email & password and verify admin authorization
 */
export async function signInAdmin(email, password) {
  const client = getClient()
  if (!isClientReady() || !client) {
    return { data: null, error: new Error('Supabase is not configured') }
  }
  const cleanEmail = typeof email === 'string' ? email.trim() : ''
  if (!cleanEmail || !password) {
    return { data: null, error: new Error('Email and password are required') }
  }

  const result = await client.auth.signInWithPassword({
    email: cleanEmail,
    password
  })

  if (result?.error) {
    return result
  }

  const user = result?.data?.session?.user || result?.data?.user || null
  if (!isAuthorizedAdminUser(user)) {
    try {
      await client.auth.signOut()
    } catch {
      // Ignore sign-out cleanup error
    }
    return {
      data: { session: null, user: null },
      error: new Error('Unauthorized: Account does not have studio administrator privileges.')
    }
  }

  return result
}

/**
 * Sign out current admin user
 */
export async function signOutAdmin() {
  const client = getClient()
  if (!isClientReady() || !client) {
    return { error: null }
  }
  return await client.auth.signOut()
}

/**
 * Get active admin session (only returns session if user is an authorized studio admin)
 */
export async function getAdminSession() {
  const client = getClient()
  if (!isClientReady() || !client) {
    return { session: null, user: null }
  }
  const { data, error } = await client.auth.getSession()
  if (error || !data?.session?.user) return { session: null, user: null }
  if (!isAuthorizedAdminUser(data.session.user)) {
    return { session: null, user: null }
  }
  return { session: data.session, user: data.session.user }
}

/**
 * Listen to auth state transitions
 */
export function onAuthChange(callback) {
  const client = getClient()
  if (!isClientReady() || !client) {
    return { data: { subscription: { unsubscribe: () => {} } } }
  }
  return client.auth.onAuthStateChange((event, session) => {
    if (typeof callback === 'function') {
      const authorizedSession =
        session && isAuthorizedAdminUser(session.user) ? session : null
      callback(event, authorizedSession)
    }
  })
}

/* ─────────────────────────────────────────────────────────────
   2. PUBLIC FORMS
   ───────────────────────────────────────────────────────────── */

const text = (value) => (value || '').trim()

// Inserts never ask for the row back: visitors may add entries but not read them
export async function createInquiry({ name, email, phone, service, budget, message }) {
  check(await publicClient().from('contact_inquiries').insert([{
    name: text(name),
    email: text(email),
    phone: text(phone),
    service: service || '',
    budget: budget || '',
    message: text(message),
    status: 'new',
    starred: false,
  }]))
}

/** Newsletter sign-ups are stored with the other enquiries, so they show up in the admin page */
export function subscribeToNewsletter(email) {
  return createInquiry({
    name: 'Newsletter subscriber',
    email,
    service: 'Newsletter',
    message: 'Newsletter sign-up from the website footer.',
  })
}

export async function createJobApplication({ jobId, role, name, email, phone, region, experience, linkedinUrl, notes }, resume) {
  const client = publicClient()
  const safeName = resume.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `resumes_${jobId}/${Date.now()}_${safeName}`
  // The file goes first, so an application is never saved without its resume
  check(await client.storage.from('resumes').upload(path, resume, { cacheControl: '3600', upsert: false }))
  check(await client.from('job_applications').insert([{
    job_id: jobId,
    role_title: role,
    name: text(name),
    email: text(email),
    phone: text(phone),
    region: region || '',
    experience: experience || '',
    linkedin_url: text(linkedinUrl),
    notes: text(notes),
    resume_path: path,
    resume_name: resume.name,
    resume_size: `${(resume.size / 1024 / 1024).toFixed(2)} MB`,
    status: 'new',
    starred: false,
  }]))
}

/* ─────────────────────────────────────────────────────────────
   3. ADMIN: ENQUIRIES AND APPLICATIONS
   ───────────────────────────────────────────────────────────── */

const TABLES = { message: 'contact_inquiries', job: 'job_applications' }

// Security rules hide rows instead of raising an error, so an empty answer means nothing was changed
function requireRow(result) {
  if (!check(result)?.length) throw new Error('The database did not change anything. Refresh the page and try again.')
}

/** Everything people sent through the site, newest first */
export async function getSubmissions() {
  const client = await adminClient()
  const read = async (table) => check(await client.from(table).select('*').order('created_at', { ascending: false }))
  const [inquiries, applications] = await Promise.all([read(TABLES.message), read(TABLES.job)])
  return [
    ...inquiries.map((row) => ({
      id: row.id,
      type: 'message',
      createdAt: row.created_at,
      name: row.name,
      email: row.email,
      phone: row.phone,
      service: row.service,
      budget: row.budget,
      message: row.message,
      status: row.status,
      starred: row.starred,
    })),
    ...applications.map((row) => ({
      id: row.id,
      type: 'job',
      createdAt: row.created_at,
      jobId: row.job_id,
      role: row.role_title,
      name: row.name,
      email: row.email,
      phone: row.phone,
      region: row.region,
      experience: row.experience,
      portfolioUrl: row.linkedin_url,
      coverNote: row.notes,
      resumePath: row.resume_path,
      resumeName: row.resume_name,
      status: row.status,
      starred: row.starred,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

/** `changes` is `{ status }` or `{ starred }` */
export async function updateSubmission({ type, id }, changes) {
  const client = await adminClient()
  requireRow(await client.from(TABLES[type]).update(changes).eq('id', id).select('id'))
}

export async function deleteSubmission({ type, id, resumePath }) {
  const client = await adminClient()
  if (resumePath) check(await client.storage.from('resumes').remove([resumePath]))
  requireRow(await client.from(TABLES[type]).delete().eq('id', id).select('id'))
}

/** A private link to a resume that stops working after an hour */
export async function getResumeSignedUrl(resumePath) {
  const client = await adminClient()
  return check(await client.storage.from('resumes').createSignedUrl(resumePath, 3600)).signedUrl
}

/* ─────────────────────────────────────────────────────────────
   4. ADMIN: JOB OPENINGS
   ───────────────────────────────────────────────────────────── */

/** All job openings, including drafts and closed ones */
export async function getJobs() {
  const client = await adminClient()
  const rows = check(await client.from('job_postings').select('*').order('display_order').order('created_at'))
  return rows.map(mapJobFromDB)
}

/** Adds a job, or updates `existing`. Fields the editor does not show keep their current value. */
export async function saveJob(changes, existing, nextOrder) {
  const standard = INITIAL_JOB_POSTINGS[0]
  const job = {
    aboutCompany: standard.aboutCompany,
    companyMission: standard.companyMission,
    equalOpportunity: standard.equalOpportunity,
    legalDisclaimer: standard.legalDisclaimer,
    displayOrder: nextOrder,
    ...existing,
    ...changes,
  }
  const client = await adminClient()
  requireRow(await client.from('job_postings').upsert([{
    id: job.id,
    slug: job.slug || job.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    tab_label: job.tabLabel,
    title: job.title,
    division: job.division,
    status: job.status,
    badges: job.badges,
    about_company: job.aboutCompany,
    about_job: job.aboutJob,
    responsibilities: job.responsibilities,
    compensation_lead: job.compensationLead,
    compensation_items: job.compensationItems || [],
    compensation_terms: job.compensationTerms || '',
    minimum_qualifications: job.minimumQualifications,
    preferred_qualifications: job.preferredQualifications,
    what_success_looks_like: job.whatSuccessLooksLike || '',
    thrive_points: job.thrivePoints || [],
    company_mission: job.companyMission,
    equal_opportunity: job.equalOpportunity,
    legal_disclaimer: job.legalDisclaimer,
    form_config: job.formConfig || {},
    display_order: job.displayOrder,
    updated_at: new Date().toISOString(),
  }], { onConflict: 'id' }).select('id'))
}

export async function deleteJob(id) {
  const client = await adminClient()
  requireRow(await client.from('job_postings').delete().eq('id', id).select('id'))
}
