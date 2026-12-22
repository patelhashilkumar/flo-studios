import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import * as m from 'framer-motion/m'

const DEFAULT_REGION_OPTIONS = [
  { value: '', label: 'Select Region' },
  { value: 'North America', label: 'North America' },
  { value: 'Europe', label: 'Europe' },
  { value: 'Other region / Global Remote', label: 'Other region / Global Remote' }
]

const DEFAULT_EXPERIENCE_OPTIONS = [
  { value: '', label: 'Select Experience Level' },
  { value: 'Meets qualification', label: 'Meets qualification requirements' },
  { value: 'Senior / Lead', label: 'Senior / Lead level' }
]

// Only needed once someone applies, so it loads when they first touch the form
const loadSubmitCode = () => import('../../services/adminStorage')

// `roleId` is the role the visitor picked. Changing it clears the answers that belong to one role.
export default function ApplicationForm({ job, roleId }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [region, setRegion] = useState('')
  const [experience, setExperience] = useState('')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [rawFile, setRawFile] = useState(null)
  const [resumeName, setResumeName] = useState('')
  const [resumeSize, setResumeSize] = useState('')
  const [resumeType, setResumeType] = useState('')
  const [isReadingFile, setIsReadingFile] = useState(false)
  const [termsConfirmed, setTermsConfirmed] = useState(false)
  const [status, setStatus] = useState('idle') // 'idle' | 'submitting' | 'success'
  const [errorMessage, setErrorMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [honeypot, setHoneypot] = useState('')

  const fileInputRef = useRef(null)

  const [answeredRole, setAnsweredRole] = useState(roleId)
  if (answeredRole !== roleId) {
    setAnsweredRole(roleId)
    setStatus('idle')
    setErrorMessage('')
    setRegion('')
    setExperience('')
    setResumeName('')
    setResumeSize('')
    setResumeType('')
    setRawFile(null)
    setTermsConfirmed(false)
  }
  useEffect(() => {
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [roleId])

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
  }

  const handleProcessFile = (file) => {
    if (!file) return
    setErrorMessage('')
    if (status === 'success') {
      setStatus('idle')
    }

    // Validate non-empty file
    if (file.size === 0) {
      setErrorMessage('Uploaded file is empty. Please select a valid document.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validate size: 5MB max (5 * 1024 * 1024)
    const maxBytes = 5 * 1024 * 1024
    if (file.size > maxBytes) {
      setErrorMessage('Resume file exceeds 5MB limit. Please upload a file under 5MB.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validate extension (.pdf, .doc, .docx)
    const validExtensions = ['.pdf', '.doc', '.docx']
    const lowerName = file.name.toLowerCase()
    const isValidExtension = validExtensions.some((ext) => lowerName.endsWith(ext))
    if (!isValidExtension) {
      setErrorMessage('Invalid file format. Please upload a PDF, DOC, or DOCX document.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validate MIME type if reported by browser
    const validMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream'
    ]
    if (file.type && !validMimeTypes.includes(file.type)) {
      setErrorMessage('Invalid document type. Please upload a PDF, DOC, or DOCX document.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setRawFile(file)
    setResumeName(file.name)
    setResumeSize(formatFileSize(file.size))
    setResumeType(file.type || 'application/pdf')
    setIsReadingFile(false)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleProcessFile(file)
    }
  }

  const handleClearResume = (e) => {
    if (e) e.stopPropagation()
    if (status === 'success') {
      setStatus('idle')
    }
    setRawFile(null)
    setResumeName('')
    setResumeSize('')
    setResumeType('')
    setIsReadingFile(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleProcessFile(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status === 'submitting') return
    setErrorMessage('')

    // Honeypot check
    if (honeypot && honeypot.trim() !== '') {
      setStatus('success')
      return
    }

    // Required Field Validations
    if (!name.trim()) {
      setErrorMessage('Please enter your full name.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.')
      return
    }

    if (!region) {
      setErrorMessage('Please select your location / region.')
      return
    }

    if (!experience) {
      setErrorMessage('Please select your experience level.')
      return
    }

    // URL validation for LinkedIn
    let cleanLinkedinUrl = linkedinUrl.trim()
    if (cleanLinkedinUrl) {
      try {
        const parsed = new URL(cleanLinkedinUrl)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setErrorMessage('Please enter a valid LinkedIn URL starting with http:// or https://')
          return
        }
      } catch {
        setErrorMessage('Please enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/username)')
        return
      }
    }

    // Mandatory Resume Validation
    if (!resumeName || !rawFile) {
      setErrorMessage('Resume upload is mandatory. Please upload a PDF, DOC, or DOCX document.')
      return
    }

    if (isReadingFile) {
      setErrorMessage('Your resume is still being processed. Please wait a moment and submit again.')
      return
    }

    if (!notes.trim()) {
      setErrorMessage('Please provide a brief summary of your background and experience.')
      return
    }

    if (!termsConfirmed) {
      setErrorMessage('You must confirm that all details and credentials provided are accurate and truthful.')
      return
    }

    setStatus('submitting')

    try {
      const { saveSubmission } = await loadSubmitCode()
      const saved = await saveSubmission({
        type: 'job',
        jobId: job.id,
        role: job.title,
        division: job.division || 'Development Division',
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        region,
        experience,
        portfolioUrl: cleanLinkedinUrl,
        resumeName,
        resumeSize,
        resumeType,
        rawFile,
        coverNote: notes.trim(),
        termsConfirmed: true
      })

      if (!saved) {
        setErrorMessage('Unable to save application. Please check your connection and try again.')
        setStatus('idle')
        return
      }

      setStatus('success')
      setName('')
      setEmail('')
      setPhone('')
      setRegion('')
      setExperience('')
      setLinkedinUrl('')
      setNotes('')
      setRawFile(null)
      setResumeName('')
      setResumeSize('')
      setResumeType('')
      setTermsConfirmed(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      console.error('Failed to submit application:', err)
      setErrorMessage(
        err?.message || 'Unable to submit application right now. Please check your connection and try again.'
      )
      setStatus('idle')
    }
  }

  const regionOptions = job.formConfig?.regionOptions || DEFAULT_REGION_OPTIONS
  const experienceOptions = job.formConfig?.experienceOptions || DEFAULT_EXPERIENCE_OPTIONS
  const experienceLabel = job.formConfig?.experienceLabel || 'Experience Level *'

  return (
    <section className="careers-form-section" id="application-form">
      <div className="careers-form-card">
        <div className="careers-form-card__header">
          <span className="careers-form-card__badge">Apply for this Role</span>
          <h2 className="careers-form-card__title">{job.title}</h2>
        </div>

        <form
          className="careers-form"
          onSubmit={handleSubmit}
          onFocus={() => loadSubmitCode().catch(() => {})}
          noValidate
        >
          {/* Anti-Bot Honeypot */}
          <div className="sr-only" aria-hidden="true" style={{ display: 'none' }}>
            <label htmlFor="careers_org_url">Do not fill this field</label>
            <input
              id="careers_org_url"
              type="text"
              name="careers_org_url"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* Row 1: Name & Email */}
          <div className="careers-form__row">
            <div className="careers-form__group">
              <label htmlFor="careers-name" className="careers-form__label">
                Full Name *
              </label>
              <input
                id="careers-name"
                type="text"
                className="careers-form__input"
                value={name}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setName(e.target.value)
                }}
                required
              />
            </div>
            <div className="careers-form__group">
              <label htmlFor="careers-email" className="careers-form__label">
                Email Address *
              </label>
              <input
                id="careers-email"
                type="email"
                className="careers-form__input"
                value={email}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setEmail(e.target.value)
                }}
                required
              />
            </div>
          </div>

          {/* Row 2: Phone & LinkedIn */}
          <div className="careers-form__row">
            <div className="careers-form__group">
              <label htmlFor="careers-phone" className="careers-form__label">
                Phone Number
              </label>
              <input
                id="careers-phone"
                type="tel"
                className="careers-form__input"
                value={phone}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setPhone(e.target.value)
                }}
              />
            </div>
            <div className="careers-form__group">
              <label htmlFor="careers-linkedin" className="careers-form__label">
                LinkedIn / Profile URL
              </label>
              <input
                id="careers-linkedin"
                type="url"
                className="careers-form__input"
                value={linkedinUrl}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setLinkedinUrl(e.target.value)
                }}
              />
            </div>
          </div>

          {/* Row 3: Location / Region & Experience */}
          <div className="careers-form__row">
            <div className="careers-form__group">
              <label htmlFor="careers-region" className="careers-form__label">
                Location / Region *
              </label>
              <select
                id="careers-region"
                className="careers-form__select"
                value={region}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setRegion(e.target.value)
                }}
                required
              >
                {regionOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="careers-form__group">
              <label htmlFor="careers-experience" className="careers-form__label">
                {experienceLabel}
              </label>
              <select
                id="careers-experience"
                className="careers-form__select"
                value={experience}
                onChange={(e) => {
                  if (status === 'success') setStatus('idle')
                  setExperience(e.target.value)
                }}
                required
              >
                {experienceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Resume Upload */}
          <div className="careers-form__group">
            <label htmlFor="careers-resume" className="careers-form__label">
              Resume / CV *
            </label>
            <input
              type="file"
              id="careers-resume"
              ref={fileInputRef}
              className="sr-only careers-file-input-sr"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />

            {!resumeName ? (
              <div
                className={`careers-dropzone ${isDragging ? 'careers-dropzone--dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                aria-label="Upload resume file dropzone"
              >
                <div className="careers-dropzone__icon-badge" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>

                <div className="careers-dropzone__content">
                  <p className="careers-dropzone__primary-text">
                    {isReadingFile ? (
                      <span className="careers-dropzone__loading">Reading document…</span>
                    ) : (
                      <>
                        <span className="careers-dropzone__action-link">Click to upload resume</span>
                        <span className="careers-dropzone__drag-text"> or drag and drop</span>
                      </>
                    )}
                  </p>
                  <p className="careers-dropzone__hint-text">
                    PDF, DOC, or DOCX · Max file size 5MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="careers-file-card">
                <div className="careers-file-card__left">
                  <div className="careers-file-card__icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <line x1="10" y1="9" x2="8" y2="9" />
                    </svg>
                  </div>
                  <div className="careers-file-card__details">
                    <span className="careers-file-card__name" title={resumeName}>{resumeName}</span>
                    <div className="careers-file-card__meta-row">
                      <span className="careers-file-card__size">{resumeSize}</span>
                      <span className="careers-file-card__dot">•</span>
                      <span className="careers-file-card__status">Ready to submit</span>
                    </div>
                  </div>
                </div>

                <div className="careers-file-card__actions">
                  <button
                    type="button"
                    className="careers-file-card__replace-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      fileInputRef.current?.click()
                    }}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className="careers-file-card__remove-btn"
                    onClick={handleClearResume}
                    title="Remove file"
                    aria-label="Remove uploaded resume"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Row 5: Background & Notes */}
          <div className="careers-form__group">
            <label htmlFor="careers-notes" className="careers-form__label">
              Background Summary & Experience *
            </label>
            <textarea
              id="careers-notes"
              className="careers-form__textarea"
              rows={5}
              value={notes}
              onChange={(e) => {
                if (status === 'success') setStatus('idle')
                setNotes(e.target.value)
              }}
              required
            />
          </div>

          {/* Row 6: Mandatory Certification Checkbox */}
          <div className="careers-form__checkbox-wrap">
            <input
              id="careers-terms"
              type="checkbox"
              className="careers-form__checkbox"
              checked={termsConfirmed}
              onChange={(e) => {
                if (status === 'success') setStatus('idle')
                setTermsConfirmed(e.target.checked)
              }}
              required
            />
            <label htmlFor="careers-terms" className="careers-form__checkbox-label">
              {job.legalDisclaimer ||
                'By applying for this role, you confirm that all information and details provided to Flo Studios are accurate and truthful, and that all certifications and credentials submitted belong to you.'}
            </label>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="careers-form__alert careers-form__alert--error" role="alert">
              {errorMessage}
            </div>
          )}

          {/* Submit Button */}
          <m.button
            type="submit"
            disabled={status === 'submitting' || status === 'success' || isReadingFile}
            className={`careers-submit-btn ${status === 'success' ? 'careers-submit-btn--success' : ''}`}
            whileTap={{ scale: 0.99 }}
          >
            {status === 'submitting'
              ? 'Submitting Application…'
              : status === 'success'
              ? '✓ Application Received'
              : isReadingFile
              ? 'Processing Resume…'
              : 'Submit Application →'}
          </m.button>

          {/* Success Notification */}
          <AnimatePresence>
            {status === 'success' && (
              <m.div
                className="careers-form__alert careers-form__alert--success"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                ✓ Thank you! Your application for {job.title} has been
                received. Our team will review your qualifications and reach out if there is a match.
              </m.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </section>
  )
}
