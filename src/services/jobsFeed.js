// Job openings for the public Careers page. Reading them is one plain request, so this file must never
// import the Supabase client library, which is 50 KB.
import { INITIAL_JOB_POSTINGS } from '../data/jobPostings.js'
import { getSupabaseCredentials, isSupabaseConfigured } from '../lib/supabaseConfig.js'

const CACHE_KEY = 'FLO_STUDIOS_PUBLIC_JOBS_V1'

export function mapJobFromDB(row) {
  return {
    id: row.id,
    slug: row.slug,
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

/** The roles this visitor saw last time, or the built-in ones on a first visit */
export function getPublicJobs() {
  try {
    const jobs = JSON.parse(localStorage.getItem(CACHE_KEY))
    if (Array.isArray(jobs)) return jobs
  } catch {
    // Storage is blocked or damaged
  }
  return INITIAL_JOB_POSTINGS
}

/** An empty list means every role is closed. Only a failed request falls back to the last known roles. */
export async function loadPublicJobs() {
  if (!isSupabaseConfigured()) return getPublicJobs()
  const { url, anonKey } = getSupabaseCredentials()
  try {
    const response = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/job_postings?select=*&status=eq.active&order=display_order.asc,created_at.asc`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    })
    if (!response.ok) throw new Error(`Job openings request failed with ${response.status}`)
    const jobs = (await response.json()).map(mapJobFromDB)
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(jobs))
    } catch {
      // The page still works without the saved copy
    }
    return jobs
  } catch (err) {
    console.warn('Failed loading job openings:', err)
    return getPublicJobs()
  }
}
