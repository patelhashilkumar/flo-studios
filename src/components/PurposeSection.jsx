import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './PurposeSection.css'

gsap.registerPlugin(ScrollTrigger)

const HEADLINE = ['Idea', 'to', 'Outcome.']
const VOICES = ['serif', 'sans', 'italic']

export default function PurposeSection() {
  const sectionRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.purpose__word').forEach((word) => {
        gsap.from(word.children, {
          yPercent: 30,
          opacity: 0,
          duration: 0.9,
          stagger: 0.04,
          ease: 'power3.out',
          scrollTrigger: { trigger: word, start: 'top 88%', once: true },
        })
      })

      gsap.utils.toArray('.purpose__reveal').forEach((block) => {
        gsap.from(block, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: block, start: 'top 90%', once: true },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="purpose" id="about-us" ref={sectionRef} aria-labelledby="purpose-heading">
      <div className="purpose__inner">
        <h2 className="purpose__overline" id="purpose-heading">Our Purpose</h2>

        <p className="purpose__lead purpose__reveal">
          Most good ideas die in the space between vision and execution. We built Flo to close that gap.
        </p>

        <h3 className="purpose__headline">
          <span className="sr-only">{HEADLINE.join(' ')}</span>
          {HEADLINE.map((word, w) => (
            <span key={word} className={`purpose__word purpose__word--${VOICES[w]}`} aria-hidden="true">
              {[...word].map((char, i) => <span key={i} className="purpose__char">{char}</span>)}
            </span>
          ))}
        </h3>

        <p className="purpose__text purpose__text--first purpose__reveal">
          Whether we’re building a product or growing a channel, the same team stays with the work from the first idea to the moment it lives in the world.
        </p>
        <p className="purpose__text purpose__text--second purpose__reveal">
          That means owning every stage with the same team: the instinct for what holds attention, the clarity for where you actually stand, the craft to execute across disciplines, and the ownership to stay until it performs. We measure success by what ships and what grows, not by what gets delivered and left behind.
        </p>

        <Link to="/about" className="purpose__cta purpose__reveal">
          Learn more about our studio
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </section>
  )
}
