import './sections.css'

const LINKS = [
  { label: 'How it works', href: '#how' },
  { label: 'Rewards', href: '#rewards' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Terms', href: '#terms' },
  { label: 'Privacy', href: '#privacy' },
]

export function Footer() {
  return (
    <footer className="v2s-footer">
      <div className="v2s-wrap">
        <div className="v2s-footer-row">
          <a href="#top" className="v2s-footer-logo rx-script" translate="no" aria-label="ReferX home">
            ReferX
          </a>
          <nav aria-label="Footer">
            <ul>
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <small>© 2026 ReferX. All rights reserved.</small>
      </div>
    </footer>
  )
}
