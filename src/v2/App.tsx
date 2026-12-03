import { useEffect } from 'react'
import Lenis from 'lenis'
import { Features, Hero, Marquee, Nav, Quote } from './top/TopSections'
import { CtaBand, Stats, Support, Faq, Footer } from './sections'

/** v2: the ReferX site laid out like a classic product landing page (split hero, proof, features, FAQ). */
export default function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.1 })
    let raf = 0
    const loop = (t: number) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  return (
    <>
      <a href="#main" className="rx-skip">
        Skip to Content
      </a>
      <Nav />
      <main id="main" className="v2">
        <Hero />
        <Marquee />
        <Features />
        <Quote />
        <CtaBand variant="mid" />
        <Stats />
        <Support />
        <Faq />
        <CtaBand variant="final" />
      </main>
      <Footer />
    </>
  )
}
