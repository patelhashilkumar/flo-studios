import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './PurposeSection.css'

gsap.registerPlugin(ScrollTrigger)

const HEADLINE = ['Idea', 'to', 'Outcome.']

export default function PurposeSection() {
  const sectionRef = useRef(null)
  const headlineRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // The line fills in letter by letter as it moves up the screen
      gsap.fromTo('.purpose__char', { color: '#c9c9ce' }, {
        color: '#000000',
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: { trigger: headlineRef.current, start: 'top 82%', end: 'top 30%', scrub: 0.6 },
      })

      gsap.from('.purpose__reveal', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.purpose__body', start: 'top 85%', once: true },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="purpose" id="about-us" ref={sectionRef} aria-labelledby="purpose-heading">
      <div className="purpose__inner">
        <h2 className="purpose__overline" id="purpose-heading">Our Purpose</h2>

        <h3 className="purpose__headline" ref={headlineRef}>
          <span className="sr-only">{HEADLINE.join(' ')}</span>
          {HEADLINE.map((word) => (
            <span key={word} className="purpose__word" aria-hidden="true">
              {[...word].map((char, i) => <span key={i} className="purpose__char">{char}</span>)}
            </span>
          ))}
        </h3>

        <div className="purpose__body">
          <p className="purpose__lead purpose__reveal">
            Most good ideas die in the space between vision and execution. We built Flo to close that gap.
          </p>

          <div className="purpose__detail">
            <p className="purpose__reveal">
              Whether we’re building a product or growing a channel, the same team stays with the work from the first idea to the moment it lives in the world.
            </p>
            <p className="purpose__reveal">
              That means owning every stage with the same team: the instinct for what holds attention, the clarity for where you actually stand, the craft to execute across disciplines, and the ownership to stay until it performs. We measure success by what ships and what grows, not by what gets delivered and left behind.
            </p>
            <Link to="/about" className="purpose__cta purpose__reveal">
              Learn more about our studio
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
