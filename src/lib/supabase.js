/**
 * ══════════════════════════════════════════════════════════════
 * FLO STUDIOS — SUPABASE CLIENT INITIALIZATION & CONFIG CHECK
 * ══════════════════════════════════════════════════════════════
 */

import { createClient } from '@supabase/supabase-js'
import { getSupabaseCredentials, isSupabaseConfigured } from './supabaseConfig.js'

export { getSupabaseCredentials, isSupabaseConfigured }

const initialCreds = getSupabaseCredentials()

/**
 * Initialize Supabase client when environment variables are configured
 */
export const supabase = isSupabaseConfigured()
  ? createClient(initialCreds.url, initialCreds.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null

