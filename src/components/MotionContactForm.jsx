import { useState, useEffect, useRef } from 'react'
import { useMotionValue, animate, AnimatePresence } from 'framer-motion'
import * as m from 'framer-motion/m'
import Envelope from './EnvelopeArt'
import { range, smooth, soft, pose } from '../utils/envelopeMath'
import './MotionContactForm.css'

/* ═══════════════════════════════════════════════════
   SUBMIT BUTTON ICON (Clean Arrow, Spinner, Checkmark)
   ═══════════════════════════════════════════════════ */

function SubmitIcon({ isPending, isSuccess }) {
  if (isPending) {
    return <span className="motion-submit-spinner" aria-hidden="true" />
  }
  if (isSuccess) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    )
  }
  return (
    <svg
      className="motion-submit-arrow"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

/* ═══════════════════════════════════════════════════
   MOTION SUBMIT BUTTON COMPONENT
   ═══════════════════════════════════════════════════ */

function MotionSubmitButton({ status, disabled, onReset }) {
  const isPending = status === 'pending'
  const isSuccess = status === 'success'

  return (
    <m.button
      type={isSuccess ? 'button' : 'submit'}
      disabled={disabled || isPending}
      onClick={isSuccess ? onReset : undefined}
      className={`motion-submit-btn ${isSuccess ? 'motion-submit-btn--success' : ''}`}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
      whileTap={status === 'idle' ? { scale: 0.98 } : {}}
      title={isSuccess ? 'Click to send another message' : 'Send message'}
    >
      <span className="motion-submit-btn__label">
        {isPending ? 'Sending…' : isSuccess ? 'Thank you, message received.' : 'Send message'}
      </span>
      <SubmitIcon isPending={isPending} isSuccess={isSuccess} />
    </m.button>
  )
}

const SERVICES = [
  'Development Division',
  'Creator / Content',
  'Motion Graphics',
  '3D & CGI',
  'Brand Identity',
  'Creative Tech'
]

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT: MOTION CONTACT FORM
   ═══════════════════════════════════════════════════ */

function resolveDefaultService(initialDivision, activeSubject) {
  if (initialDivision) {
    const normalized = String(initialDivision).toLowerCase().trim()
    if (normalized === 'development' || normalized === 'dev' || normalized === 'build') {
      return 'Development Division'
    }
    if (normalized === 'creator' || normalized === 'content' || normalized === 'media') {
      return 'Creator / Content'
    }
  }
  if (activeSubject === 'Start a Project') return 'Development Division'
  if (activeSubject === 'Press & Media') return 'Brand Identity'
  if (activeSubject === 'General Note') return 'Creative Tech'
  return 'Development Division'
}

export default function MotionContactForm({ activeSubject, initialDivision }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const propKey = `${initialDivision || ''}:${activeSubject || ''}`
  const [serviceSelection, setServiceSelection] = useState({ key: propKey, value: null })
  const selectedService =
    serviceSelection.key === propKey && serviceSelection.value
      ? serviceSelection.value
      : resolveDefaultService(initialDivision, activeSubject)
  const setSelectedService = (value) => setServiceSelection({ key: propKey, value })
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'pending' | 'success'
  const [isDelivering, setIsDelivering] = useState(false)

  const cardRef = useRef(null)
  const progress = useMotionValue(0)
  const isRunningRef = useRef(false)

  const [bounds, setBounds] = useState({
    left: 0,
    top: 0,
    width: 560,
    height: 520,
    radius: 28,
    shadow: '0 16px 40px -20px rgba(24, 22, 20, 0.25)',
    border: '1px solid rgba(24, 22, 20, 0.12)'
  })

  const sceneConfig = {
    duration: 4.8,
    flight: 1,
    paper: '#FFFFFF',
    seal: '#A82B32',
    sealSize: 64,
    mailbox: '#343E3C'
  }

  // Synchronize form card style with the delivery progress motion value
  useEffect(() => {
    const unsubscribe = progress.on('change', (p) => {
      const formEl = cardRef.current
      if (!formEl) return

      const returning = p >= 1.01
      const cardOpacity = returning
        ? soft(range(p, 1.01, 1.08))
        : 1 - smooth(range(p, 0.08, 0.18))

      formEl.style.opacity = String(cardOpacity)

      if (!returning && p < 1.01) {
        const q = pose(Math.min(p, 0.46))
        formEl.style.transform = `translate3d(0,${q.y}px,0) rotate(${q.rotate}deg) scale(${q.scale}) perspective(1200px) rotateX(${q.rx}deg)`
      } else {
        formEl.style.transform = 'none'
      }
    })

    return () => unsubscribe()
  }, [progress])

  const runDeliverySequence = async () => {
    if (isRunningRef.current) return
    isRunningRef.current = true

    // Measure live form dimensions
    if (cardRef.current) {
      const w = cardRef.current.offsetWidth || 560
      const h = cardRef.current.offsetHeight || 520
      setBounds({
        left: 0,
        top: 0,
        width: w,
        height: h,
        radius: 28,
        shadow: '0 16px 40px -20px rgba(24, 22, 20, 0.25)',
        border: '1px solid rgba(24, 22, 20, 0.12)'
      })
      cardRef.current.style.willChange = 'transform, opacity'
      cardRef.current.style.transformOrigin = '50% 50%'
    }

    setStatus('pending')
    setIsDelivering(true)
    progress.set(0)

    // Helper promise for linear progress
    const move = (to, seconds) =>
      new Promise((resolve) => {
        animate(progress, to, {
          duration: Math.max(0.01, seconds),
          ease: 'linear',
          onComplete: () => resolve(true)
        })
      })

    // Phase 1: Card lifts off, folds into envelope, wax seal stamps on (1.5s)
    await move(0.46, 1.5)

    // Phase 2: Mailbox appears, door swings open, letter flies in, door shuts, flag flips (2.5s)
    await move(1.0, 2.5)

    // Phase 3: Mailbox fades, form returns smoothly (0.6s)
    await move(1.08, 0.6)

    // Completed
    if (cardRef.current) {
      cardRef.current.style.opacity = '1'
      cardRef.current.style.transform = 'none'
    }

    setIsDelivering(false)
    setStatus('success')
    isRunningRef.current = false

    // Auto reset after 8 seconds of displaying success
    setTimeout(() => {
      setStatus((cur) => (cur === 'success' ? 'idle' : cur))
    }, 8000)
  }

  const [submitError, setSubmitError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status === 'pending' || isRunningRef.current) return
    setSubmitError('')

    if (honeypot.trim()) {
      // Silent drop for automated bots
      runDeliverySequence()
      return
    }

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setSubmitError('Please fill out your name, email address, and message.')
      return
    }

    setStatus('pending')
    try {
      const { createInquiry } = await import('../services/supabaseService')
      await createInquiry({
        name: trimmedName,
        email: trimmedEmail,
        phone,
        service: selectedService,
        message: trimmedMessage
      })

      await runDeliverySequence()
    } catch (err) {
      console.error('Contact inquiry submission failed:', err)
      setStatus('idle')
      setSubmitError(
        err?.message ||
          'Unable to deliver your message right now. Please check your connection and try again.'
      )
    }
  }

  const handleReset = () => {
    setStatus('idle')
    setSubmitError('')
    setName('')
    setEmail('')
    setPhone('')
    setMessage('')
  }

  return (
    <div className="motion-form-container" style={{ position: 'relative', width: '100%', overflow: 'visible' }}>
      {/* The Contact Card Form */}
      <div className="motion-form-card" ref={cardRef}>
        <div className="motion-form-card__header">
          <h2 className="motion-form-card__title">Start a Conversation</h2>
          <p className="motion-form-card__desc">
            Tell us about your project, timeline, or vision. We respond within 24 hours.
          </p>
        </div>

        <form className="motion-form" onSubmit={handleSubmit}>
          {/* Anti-Bot Honeypot */}
          <div className="sr-only" aria-hidden="true" style={{ display: 'none' }}>
            <label htmlFor="contact_org_fax">Do not fill this field</label>
            <input
              id="contact_org_fax"
              type="text"
              name="contact_org_fax"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* Name & Email Row */}
          <div className="motion-form__row">
            <div className="motion-form__group">
              <label htmlFor="contact-name" className="motion-form__label">Your Name *</label>
              <input
                id="contact-name"
                type="text"
                className="motion-form__input"
                placeholder="Your Full Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (status === 'success') setStatus('idle')
                  if (submitError) setSubmitError('')
                }}
                required
              />
            </div>
            <div className="motion-form__group">
              <label htmlFor="contact-email" className="motion-form__label">Email Address *</label>
              <input
                id="contact-email"
                type="email"
                className="motion-form__input"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (status === 'success') setStatus('idle')
                  if (submitError) setSubmitError('')
                }}
                required
              />
            </div>
          </div>

          {/* Phone & Service Row */}
          <div className="motion-form__group">
            <label htmlFor="contact-phone" className="motion-form__label">Phone Number (Optional)</label>
            <input
                id="contact-phone"
              type="tel"
              className="motion-form__input"
              placeholder="+1 (555) 000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {/* Discipline / Service Selection Chips */}
          <div className="motion-form__group">
            <span id="contact-focus" className="motion-form__label">Discipline / Project Focus</span>
            <div className="motion-form__chips" role="group" aria-labelledby="contact-focus">
              {SERVICES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={selectedService === s}
                  className={`motion-form__chip ${selectedService === s ? 'motion-form__chip--active' : ''}`}
                  onClick={() => setSelectedService(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input */}
          <div className="motion-form__group">
            <label htmlFor="contact-message" className="motion-form__label">Your Message *</label>
            <textarea
                id="contact-message"
              className="motion-form__textarea"
              placeholder="A big idea, a small question, or just a little hello…"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value)
                if (status === 'success') setStatus('idle')
                if (submitError) setSubmitError('')
              }}
              rows={4}
              required
            />
          </div>

          {/* Framer Motion Submit Button with Postal Delivery State */}
          <div className="motion-submit-btn-wrap">
            <MotionSubmitButton
              status={status}
              onReset={handleReset}
            />
          </div>

          {/* Feedback note when delivery finishes or fails */}
          <AnimatePresence>
            {submitError && (
              <m.div
                role="alert"
                className="motion-form__feedback motion-form__feedback--error"
                style={{ color: '#c53030', marginTop: '0.75rem', fontWeight: 500 }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                ⚠️ {submitError}
              </m.div>
            )}
            {status === 'success' && !submitError && (
              <m.div
                className="motion-form__feedback"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                ✓ Thank you! Your note has been delivered into our studio mailbox.
              </m.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      {/* 3D Envelope & Mailbox Delivery Scene Overlay */}
      {isDelivering && (
        <Envelope progress={progress} bounds={bounds} config={sceneConfig} />
      )}
    </div>
  )
}
