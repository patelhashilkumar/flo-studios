import { useState } from 'react'
import { Link } from 'react-router-dom'
import { isSupabaseConfigured } from '../../services/adminStorage'
import { signInAdmin, isAuthorizedAdminUser } from '../../services/supabaseService'
import SEO from '../../components/SEO'

export default function AdminLogin({ onSignedIn }) {
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false)

  const handleAdminSignIn = async (e) => {
    if (e) e.preventDefault()
    setAuthError('')
    setIsSubmittingAuth(true)

    const cleanEmail = (adminEmail || '').trim().toLowerCase()
    const cleanPassword = (adminPassword || '').trim()

    if (!cleanEmail || !cleanPassword) {
      setAuthError('Please enter both Admin Email and password.')
      setIsSubmittingAuth(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setAuthError('Supabase authentication is not configured for this environment.')
      setIsSubmittingAuth(false)
      return
    }

    try {
      const { data, error } = await signInAdmin(cleanEmail, cleanPassword)
      const user = data?.session?.user || null
      if (!error && data?.session && isAuthorizedAdminUser(user)) {
        onSignedIn(user)
        return
      }
      if (error) {
        if (error.message === 'Failed to fetch') {
          setAuthError(
            'Network error: Unable to reach Supabase. If using Brave or an ad blocker, disable Shields for this site; or enable Secure DNS (Cloudflare 1.1.1.1 / Google) if your ISP blocks supabase.co.'
          )
        } else {
          setAuthError(error.message)
        }
      } else {
        setAuthError('Invalid administrator credentials or unauthorized account.')
      }
    } catch (err) {
      console.warn('Supabase auth attempt failed:', err)
      const isFetchErr = err?.message === 'Failed to fetch' || err?.name === 'TypeError'
      setAuthError(
        isFetchErr
          ? 'Network error: Unable to reach Supabase. Check your internet connection or disable ad blockers / Brave Shields.'
          : 'Unable to verify administrator credentials. Please try again.'
      )
    }

    setIsSubmittingAuth(false)
  }

  return (
    <main className="admin-lock-page">
      <SEO title="Studio Portal, Flo Studios" description="Restricted studio administrative portal." noindex={true} />
      <div className="admin-lock-card">
        <h1 className="admin-lock-title">Flo Studios Admin</h1>
        <p className="admin-lock-sub">
          Authenticate with your studio administrator account to access client leads, applications, and job management.
        </p>

        <form onSubmit={handleAdminSignIn} className="admin-lock-form">
          <div className="admin-lock-field">
            <label className="admin-lock-label">Admin ID / Email</label>
            <input
              type="text"
              placeholder=""
              value={adminEmail}
              onChange={(e) => {
                setAdminEmail(e.target.value)
                if (authError) setAuthError('')
              }}
              className="admin-lock-input admin-lock-input--left"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              required
              autoFocus
            />
          </div>

          <div className="admin-lock-field">
            <label className="admin-lock-label">Password</label>
            <div className="admin-lock-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value)
                  if (authError) setAuthError('')
                }}
                className="admin-lock-input admin-lock-input--left admin-lock-input--password"
                required
              />
              <button
                type="button"
                className="admin-lock-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="admin-lock-buttons">
            <button type="submit" className="admin-lock-btn" disabled={isSubmittingAuth}>
              {isSubmittingAuth ? 'Verifying Credentials...' : 'Sign In to Studio Portal →'}
            </button>
          </div>

          {authError && <p className="admin-lock-err-msg">{authError}</p>}
        </form>

        <div className="admin-lock-footer">
          <Link to="/" className="admin-lock-back">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </main>
  )
}
