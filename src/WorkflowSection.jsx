import { observeVisibility } from './utils/observeVisibility';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './WorkflowSection.css';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════
   AUTHENTIC FLO STUDIOS METHODOLOGY (Minimal)
   ═══════════════════════════════════════════════════ */

const WORKFLOW_STEPS = [
  {
    num: "01",
    tag: "DISCOVERY",
    title: "Vision & Direction",
    desc: "Defining narrative principles, kinetic tone, and technical architecture.",
    deliverable: "Motion Brand Bible"
  },
  {
    num: "02",
    tag: "PROTOTYPING",
    title: "Motion & 3D R&D",
    desc: "Kinetic storyboarding, procedural geometry, and shader exploration.",
    deliverable: "3D Pre-Vis & Shaders"
  },
  {
    num: "03",
    tag: "PRODUCTION",
    title: "Cinema & Craft",
    desc: "GPU raytracing, physical simulation, and typographic motion.",
    deliverable: "Raytraced CGI & Sound"
  },
  {
    num: "04",
    tag: "DEPLOYMENT",
    title: "Master Delivery",
    desc: "Multi-format rendering and interactive asset deployment.",
    deliverable: "Master 8K Interactive"
  }
];

// Thresholds overlap slightly so a card never flickers at a boundary
function stepFor(progress, current) {
  if (current < 3 && progress >= [0.25, 0.50, 0.75][current]) return current + 1;
  if (current > 0 && progress <= [0.22, 0.47, 0.72][current - 1]) return current - 1;
  return current;
}

const loadScene = () => import('./journeyScene');

/* ═══════════════════════════════════════════════════
   MAIN WORKFLOW SECTION EXPORT
   ═══════════════════════════════════════════════════ */

export default function WorkflowSection() {
  const sectionRef = useRef(null);
  const progressObj = useRef({ value: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [ready, setReady] = useState(false);

  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const stepRef = useRef(0);

  // Fetch the 3D code while the visitor is still higher up the page, then build it as they approach
  useEffect(() => {
    let scene;
    let cancelled = false;
    let stopObserving;

    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1500));
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    let prefetch = null;
    const prefetchWhenIdle = () => {
      prefetch = idle(() => loadScene().catch(() => {}));
    };
    // Wait for the page itself, so this never competes with the hero for bandwidth
    if (!navigator.connection?.saveData) {
      if (document.readyState === 'complete') prefetchWhenIdle();
      else window.addEventListener('load', prefetchWhenIdle, { once: true });
    }

    const build = async () => {
      try {
        const { createJourneyScene } = await loadScene();
        if (cancelled) return;
        scene = createJourneyScene(stageRef.current, () => {
          const progress = progressObj.current.value;
          const step = stepFor(progress, stepRef.current);
          if (step !== stepRef.current) {
            stepRef.current = step;
            setActiveIndex(step);
          }
          return { progress, step, card: cardRef.current };
        });
        await scene.whenReady;
        if (cancelled) return;
        setReady(true);
        stopObserving = observeVisibility(sectionRef.current, scene.setRunning);
      } catch (error) {
        // Without WebGL the heading and text still work, so carry on without the 3D view
        console.warn('Journey 3D view unavailable:', error);
      }
    };

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      build();
    }, { rootMargin: '150% 0px' });
    near.observe(sectionRef.current);

    return () => {
      cancelled = true;
      window.removeEventListener('load', prefetchWhenIdle);
      if (prefetch !== null) cancelIdle(prefetch);
      near.disconnect();
      stopObserving?.();
      scene?.dispose();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(progressObj.current, {
        // Stop at the last tower instead of flying on into empty space
        value: 0.9,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=270%",
          pin: true,
          scrub: 1.2
        }
      });
    }, section);

    // Refresh ScrollTrigger so pinning start/end calculations sync with actual DOM height
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const activeStep = WORKFLOW_STEPS[activeIndex] || WORKFLOW_STEPS[0];

  return (
    <section className="workflow-section" id="workflow" ref={sectionRef}>
      {/* 2D UI Overlay */}
      <div className="workflow-ui">
        {/* Simple & Clean Header (Inter font, no Panchang) */}
        <div className="workflow-header">
          <h2 className="workflow-title">The Journey</h2>
          <p className="workflow-desc">
            How Flo Studios engineers digital products and cinematic motion from concept to global launch.
          </p>
        </div>

        {/* Mobile HUD Milestone Card (Docked cleanly at bottom on small screens) */}
        <div className="workflow-mobile-card" aria-live="polite">
          <div className="milestone-card__glass">
            <div className="milestone-card__top">
              <div className="workflow-mobile-card__phase-wrap">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeIndex}
                    className="milestone-card__phase"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    PHASE {activeStep.num}: {activeStep.tag}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="workflow-mobile-card__dots" aria-hidden="true">
                {WORKFLOW_STEPS.map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`workflow-mobile-dot ${dotIdx === activeIndex ? 'workflow-mobile-dot--active' : ''}`}
                  />
                ))}
                <span className="milestone-card__count">{activeIndex + 1} / {WORKFLOW_STEPS.length}</span>
              </div>
            </div>

            <div className="workflow-mobile-card__body">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeIndex}
                  className="workflow-mobile-card__content"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h3 className="milestone-card__title">{activeStep.title}</h3>
                  <p className="milestone-card__desc">{activeStep.desc}</p>

                  <div className="milestone-card__deliverable">
                    <span className="milestone-card__deliverable-label">Deliverable</span>
                    <span className="milestone-card__deliverable-text">{activeStep.deliverable}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* 3D view, with the card that hovers above the current tower */}
      <div className={`workflow-canvas-container${ready ? ' is-ready' : ''}`}>
        <div className="workflow-stage" ref={stageRef} />
        <div className="milestone-card-3d-wrap" ref={cardRef}>
          <div className="milestone-card milestone-card--active" key={activeIndex}>
            <div className="milestone-card__glass">
              <div className="milestone-card__top">
                <div className="milestone-card__phase">
                  PHASE {activeStep.num}: {activeStep.tag}
                </div>
                <span className="milestone-card__count">{activeIndex + 1} / {WORKFLOW_STEPS.length}</span>
              </div>

              <h3 className="milestone-card__title">{activeStep.title}</h3>
              <p className="milestone-card__desc">{activeStep.desc}</p>

              <div className="milestone-card__deliverable">
                <span className="milestone-card__deliverable-label">Deliverable</span>
                <span className="milestone-card__deliverable-text">{activeStep.deliverable}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
