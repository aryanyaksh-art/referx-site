import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import './sections.css'

// Answers stay general where ReferX details (timing, fees, payout methods) are not final.
const QA = [
  {
    q: 'How do referral links work?',
    a: 'You get a personal ReferX link. When someone joins through it, that sign-up is credited to you and counts toward your rewards.',
  },
  {
    q: 'When do rewards arrive?',
    a: 'Rewards are tracked as soon as a friend signs up through your link. Exact timing can depend on the reward, and you can follow each one from your account.',
  },
  {
    q: 'Is ReferX free?',
    a: 'You can create an account and your referral link for free. Any future paid options will be clearly shown before you use them.',
  },
  {
    q: 'Where can I share my link?',
    a: 'Anywhere you talk to people: messages, social posts, bios, emails or communities. Please follow the rules of each place you share.',
  },
  {
    q: 'How do I cash out?',
    a: 'Once you have earned rewards, you can request a payout from your account. Available payout methods may vary.',
  },
]

export function Faq() {
  const base = useId()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="v2s-section" aria-labelledby={`${base}-h`}>
      <div className="v2s-wrap">
        <div className="v2s-faq">
          <h2 id={`${base}-h`} className="v2s-h2">
            Frequently asked questions
          </h2>
          <ul className="v2s-faq-list">
            {QA.map((item, i) => {
              const isOpen = open === i
              const btn = `${base}-q${i}`
              const panel = `${base}-a${i}`
              return (
                <li className="v2s-faq-item" key={item.q}>
                  <h3 style={{ margin: 0, fontWeight: 'inherit', fontSize: 'inherit' }}>
                    <button
                      id={btn}
                      type="button"
                      className="v2s-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      {item.q}
                      <span className="v2s-plus" aria-hidden>
                        <Plus />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panel}
                    role="region"
                    aria-labelledby={btn}
                    className="v2s-faq-a"
                    data-open={isOpen}
                    inert={!isOpen}
                  >
                    <div>
                      <p>{item.a}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
