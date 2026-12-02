import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { SLIDES } from './slides'
import type { Slide } from './slides'

const Stage = lazy(() => import('./Stage'))

const easeOut = [0.16, 1, 0.3, 1] as const
const easeIn = [0.7, 0, 0.84, 0] as const
const AUTOPLAY_MS = 11000

/** Headline split around the object: left word, a gap for the 3D model, right word. */
function Headline({ slide }: { slide: Slide }) {
  const word = (text: string, dir: 1 | -1) => (
    <motion.span
      key={`${slide.key}-${text}`}
      style={{ display: 'inline-block' }}
      initial={{ x: dir * 40, opacity: 0, filter: 'blur(10px)' }}
      animate={{ x: 0, opacity: 1, filter: 'blur(0px)', transition: { duration: 0.7, ease: easeOut, delay: 0.08 } }}
      exit={{ x: dir * -16, opacity: 0, filter: 'blur(6px)', transition: { duration: 0.22, ease: easeIn } }}
    >
      {text}
    </motion.span>
  )
  return (
    <div
      className="rx-pair rx-script"
      style={{ ['--gap' as string]: `${slide.gap}vw`, zIndex: 1 }}
      aria-hidden
    >
      <div className="rx-pair__left">
        <AnimatePresence mode="wait">{word(slide.left, -1)}</AnimatePresence>
      </div>
      <div className="rx-pair__right">
        <AnimatePresence mode="wait">{word(slide.right, 1)}</AnimatePresence>
      </div>
    </div>
  )
}

export function Hero() {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]

  // The slides shuffle themselves. (Reduced-motion visitors get a still first slide.)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), AUTOPLAY_MS)
    return () => window.clearTimeout(id)
  }, [index])

  return (
    <section
      id="top"
      className="rx-hero"
      aria-label="ReferX highlights"
      style={{ ['--rx-glow' as string]: slide.glow }}
    >
      <h1 className="sr-only" translate="no">
        ReferX: share your link, earn rewards
      </h1>

      {/* headline: two words with a gap where the object rises through */}
      <Headline slide={slide} />
      <div className="rx-rule" style={{ zIndex: 1 }} aria-hidden />

      {/* layer 2: realistic 3D object */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
        <Suspense fallback={null}>
          <Stage active={index} />
        </Suspense>
      </div>

      {/* left rail: shows which slide is up */}
      <div className="rx-rail" role="group" aria-label="Current slide">
        <span className="rx-rail__line" aria-hidden />
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className="rx-dot"
            aria-current={i === index}
            aria-label={`${s.left} ${s.right}, slide ${i + 1} of ${SLIDES.length}`}
            onClick={() => setIndex(i)}
          />
        ))}
        <span className="rx-rail__line" aria-hidden />
      </div>

      {/* bottom right: description */}
      <div className="rx-info" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.key}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.5, ease: easeOut, delay: 0.1 } }}
            exit={{ y: -8, opacity: 0, transition: { duration: 0.16, ease: easeIn } }}
          >
            <h2 className="rx-info__title">
              <span className="rx-script">{slide.titleScript}</span>
              <span>{slide.titleRest}</span>
            </h2>
            <p>{slide.body}</p>
            <a href="#how" className="rx-more">
              {slide.cta}
              <ArrowUpRight aria-hidden />
            </a>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="rx-cta">
        <button type="button" className="rx-btn rx-btn--solid">
          Sign Up Free
        </button>
      </div>

      <p className="rx-foot" style={{ margin: 0 }}>
        © 2026 ReferX
        <br />
        All rights reserved
      </p>
    </section>
  )
}
