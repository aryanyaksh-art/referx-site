const LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'How it works', href: '#how' },
  { label: 'Rewards', href: '#rewards' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function XMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M4.5 4.5 19.5 19.5" />
      <path d="M19.5 4.5 13.2 11.2" />
      <path d="M4.5 19.5 10.8 12.8" />
    </svg>
  )
}

export function Topbar() {
  return (
    <header className="rx-nav">
      <a href="#top" className="rx-logo rx-script" aria-label="ReferX home" translate="no">
        ReferX
      </a>

      <nav aria-label="Main">
        <ul className="rx-links">
          {LINKS.map((l, i) => (
            <li key={l.label}>
              <a href={l.href} aria-current={i === 0 ? 'page' : undefined}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="rx-tools">
        <a className="rx-icon-btn" href="https://instagram.com" aria-label="ReferX on Instagram">
          <InstagramMark />
        </a>
        <a className="rx-icon-btn" href="https://x.com" aria-label="ReferX on X">
          <XMark />
        </a>
        <button type="button" className="rx-btn" style={{ marginLeft: '0.5rem' }}>
          Login
        </button>
      </div>
    </header>
  )
}
