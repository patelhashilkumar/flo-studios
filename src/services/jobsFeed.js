// Job openings for the public Careers page. Reading them is one plain request, so this file must never
// import the Supabase client library, which is 50 KB.
import { INITIAL_JOB_POSTINGS } from '../data/jobPostings.js'
import { getSupabaseCredentials, isSupabaseConfigured } from '../lib/supabaseConfig.js'

export const JOBS_STORAGE_KEY = 'FLO_STUDIOS_JOBS_V1'
// Visitors only see published roles, so their copy must not replace the admin's, which also has drafts
const PUBLIC_JOBS_KEY = 'FLO_STUDIOS_PUBLIC_JOBS_V1'

export function getStorage() {
  if (typeof localStorage !== 'undefined') return localStorage
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  return null
}

// Tell open pages that stored data changed
export function emitChange() {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('flo-storage-update'))
  }
}

export function mapJobFromDB(row) {
  return {
    id: row.id,
    slug: row.slug,
    tabNumber: row.tab_number,
    tabLabel: row.tab_label,
    title: row.title,
    division: row.division,
    status: row.status,
    badges: Array.isArray(row.badges) ? row.badges : [],
    aboutCompany: row.about_company,
    aboutJob: Array.isArray(row.about_job) ? row.about_job : [row.about_job],
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
    compensationLead: row.compensation_lead,
    compensationItems: Array.isArray(row.compensation_items) ? row.compensation_items : [],
    compensationTerms: row.compensation_terms,
    minimumQualifications: Array.isArray(row.minimum_qualifications) ? row.minimum_qualifications : [],
    preferredQualifications: Array.isArray(row.preferred_qualifications) ? row.preferred_qualifications : [],
    whatSuccessLooksLike: row.what_success_looks_like,
    thrivePoints: Array.isArray(row.thrive_points) ? row.thrive_points : [],
    companyMission: row.company_mission,
    equalOpportunity: row.equal_opportunity,
    legalDisclaimer: row.legal_disclaimer,
    formConfig: row.form_config || {},
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

/**
 * Retrieve all job postings from persistent storage.
 */
export function getJobs(key = JOBS_STORAGE_KEY) {
  const storage = getStorage()
  if (!storage) return INITIAL_JOB_POSTINGS
  try {
    const raw = storage.getItem(key)
    if (!raw) {
      storage.setItem(key, JSON.stringify(INITIAL_JOB_POSTINGS))
      return INITIAL_JOB_POSTINGS
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      storage.setItem(key, JSON.stringify(INITIAL_JOB_POSTINGS))
      return INITIAL_JOB_POSTINGS
    }
    // Filter out legacy placeholder roles
    const cleaned = parsed.filter(
      (job) => job && job.id !== 'eng' && job.slug !== 'full-stack-product-engineer'
    )
    if (cleaned.length !== parsed.length) {
      const sanitized = cleaned.length > 0 ? cleaned : INITIAL_JOB_POSTINGS
      storage.setItem(key, JSON.stringify(sanitized))
      return sanitized
    }

    return parsed
  } catch (err) {
    console.error('Failed reading jobs from storage:', err)
    return INITIAL_JOB_POSTINGS
  }
}

export const getPublicJobs = () => getJobs(PUBLIC_JOBS_KEY)

export async function loadPublicJobs() {
  if (!isSupabaseConfigured()) return getPublicJobs()
  const { url, anonKey } = getSupabaseCredentials()
  try {
    const response = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/job_postings?select=*&order=display_order.asc`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    })
    if (!response.ok) throw new Error(`Job openings request failed with ${response.status}`)
    const rows = await response.json()
    if (!Array.isArray(rows) || rows.length === 0) return getPublicJobs()
    const jobs = rows.map(mapJobFromDB)
    getStorage()?.setItem(PUBLIC_JOBS_KEY, JSON.stringify(jobs))
    return jobs
  } catch (err) {
    console.warn('Failed loading job openings:', err)
    return getPublicJobs()
  }
}
