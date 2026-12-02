import { useEffect } from 'react'
import Lenis from 'lenis'
import { Topbar } from './components/referx/Topbar'
import { Hero } from './components/referx/Hero'
import { Marquee } from './components/referx/Marquee'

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
      <Topbar />
      <main id="main">
        <Hero />
        <Marquee />
      </main>
    </>
  )
}
