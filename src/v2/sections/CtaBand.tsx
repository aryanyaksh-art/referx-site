import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import './sections.css'

const COPY = {
  mid: 'Join people turning links into rewards',
  final: 'Your link. Your rewards.',
} as const

/** Email sign-up band. Visual only for now: submitting does nothing. */
export function CtaBand({ variant }: { variant: 'mid' | 'final' }) {
  const id = useId()
  return (
    <section className="v2s-section" aria-labelledby={`${id}-h`}>
      <div className="v2s-wrap">
        <div className={`v2s-cta${variant === 'final' ? ' v2s-cta--final' : ''}`}>
          <h2 id={`${id}-h`} className="v2s-h2">
            {COPY[variant]}
          </h2>
          <form className="v2s-form" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor={`${id}-email`} className="sr-only">
              Email address
            </label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="you@example.com…"
              required
            />
            <button type="submit" className="v2s-btn">
              Start Free
              <ArrowRight aria-hidden />
            </button>
          </form>
          <p className="v2s-consent">By signing up you agree to receive emails from ReferX.</p>
        </div>
      </div>
    </section>
  )
}
