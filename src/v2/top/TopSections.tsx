import { lazy, Suspense, useId } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Check, Copy, Landmark, Link as LinkIcon, Mail, MessageCircle, Share2 } from 'lucide-react'

const GiftCanvas = lazy(() => import('./GiftCanvas'))
const easeOut = [0.16, 1, 0.3, 1] as const

/* 1. Sticky slim nav ---------------------------------------------------- */
export function Nav() {
  return (
    <header className="v2-nav">
      <a href="#top" className="v2-logo" translate="no" aria-label="ReferX home">
        <span className="v2-logo__mark" aria-hidden>
          R
        </span>
        referx
      </a>
      <a href="#signup" className="rx-btn rx-btn--solid v2-nav__cta">
        Sign Up Free
      </a>
    </header>
  )
}

/* 2. Split hero ---------------------------------------------------------- */
export function Hero() {
  const emailId = useId()
  return (
    <section id="top" className="v2-hero" aria-labelledby="v2-hero-title">
      <motion.div
        className="v2-hero__copy"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: easeOut }}
      >
        <h1 id="v2-hero-title" className="v2-hero__title">
          Turn every link into <span className="v2-accent">rewards</span>
        </h1>
        <p className="v2-hero__sub">
          ReferX gives you one link to share anywhere. When friends join through it, you earn. Start free in
          under a minute.
        </p>

        <form id="signup" className="v2-capsule" onSubmit={(e) => e.preventDefault()}>
          <p className="v2-capsule__lead">
            <strong>Start free.</strong> Your link is ready the moment you sign up.
          </p>
          <div className="v2-capsule__row">
            <label htmlFor={emailId} className="sr-only">
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="you@example.com…"
              className="v2-capsule__input"
            />
            <button type="submit" className="v2-capsule__btn">
              Start free
              <ArrowRight aria-hidden />
            </button>
          </div>
          <p className="v2-capsule__fine">By signing up you agree to receive ReferX emails.</p>
        </form>
      </motion.div>

      <div className="v2-hero__stage">
        <div className="v2-hero__glow" aria-hidden />
        <Suspense fallback={null}>
          <GiftCanvas />
        </Suspense>
      </div>
    </section>
  )
}

/* 3. Category marquee ---------------------------------------------------- */
const CATEGORIES = [
  'Creators',
  'Students',
  'Communities',
  'Small teams',
  'Newsletters',
  'Streamers',
  'Clubs',
  'Friends & family',
]

export function Marquee() {
  return (
    <section className="v2-marquee" aria-labelledby="v2-marquee-title">
      <h2 id="v2-marquee-title" className="v2-marquee__title">
        Loved by people who share
      </h2>
      <div className="v2-marquee__viewport" aria-hidden>
        <div className="v2-marquee__track">
          {[0, 1].map((k) => (
            <ul className="v2-marquee__group" key={k}>
              {CATEGORIES.map((c) => (
                <li key={`${k}-${c}`} className="v2-chip">
                  {c}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <p className="sr-only">{CATEGORIES.join(', ')}</p>
    </section>
  )
}

/* 4. Feature cards ------------------------------------------------------- */
function ShareVisual() {
  return (
    <div className="v2-vis v2-vis--share" aria-hidden>
      <div className="v2-linkpill">
        <LinkIcon />
        <span translate="no">referx.link/you</span>
        <span className="v2-linkpill__copy">
          <Copy />
        </span>
      </div>
      <div className="v2-dests">
        <span className="v2-dest">
          <MessageCircle /> Messages
        </span>
        <span className="v2-dest">
          <Mail /> Email
        </span>
        <span className="v2-dest">
          <Share2 /> Social
        </span>
      </div>
    </div>
  )
}

function TrackVisual() {
  const rows = ['Maya joined', 'Jordan joined', 'Sam joined']
  return (
    <div className="v2-vis v2-vis--track" aria-hidden>
      {rows.map((r, i) => (
        <div className="v2-joinrow" key={r} style={{ ['--i' as string]: i }}>
          <span className="v2-avatar">{r[0]}</span>
          <span className="v2-joinrow__text">{r} through your link</span>
          <span className="v2-joinrow__ok">
            <Check />
          </span>
        </div>
      ))}
    </div>
  )
}

function CashVisual() {
  return (
    <div className="v2-vis v2-vis--cash" aria-hidden>
      <div className="v2-minicard">
        <span className="v2-minicard__logo" translate="no">
          ReferX
        </span>
        <span className="v2-minicard__chip" />
        <span className="v2-minicard__num">•••• 2026</span>
      </div>
      <div className="v2-transfer">
        <Landmark /> Transfer to bank
      </div>
    </div>
  )
}

const FEATURES = [
  { title: 'Share anywhere', body: 'One personal link that works in messages, email and every social app.', Visual: ShareVisual },
  { title: 'Track every join', body: 'See who signed up through your link as it happens.', Visual: TrackVisual },
  { title: 'Cash out fast', body: 'Move what you have earned to your card or bank when you are ready.', Visual: CashVisual },
]

export function Features() {
  return (
    <section className="v2-features" aria-labelledby="v2-features-title">
      <h2 id="v2-features-title" className="v2-section-title">
        Smarter sharing starts here
      </h2>
      <div className="v2-cards">
        {FEATURES.map(({ title, body, Visual }, i) => (
          <motion.article
            key={title}
            className="v2-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut, delay: i * 0.06 }}
          >
            <Visual />
            <h3 className="v2-card__title">{title}</h3>
            <p className="v2-card__body">{body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

/* 5. Pull quote ---------------------------------------------------------- */
export function Quote() {
  return (
    <section className="v2-quote" aria-label="What people say">
      <figure>
        <blockquote className="v2-quote__text">
          <span className="v2-quote__mark">“</span>I used to paste five different referral codes into group chats. Now it is one link, and I can actually
          see who joined.”
        </blockquote>
        <figcaption className="v2-quote__by">Early ReferX user</figcaption>
      </figure>
    </section>
  )
}
