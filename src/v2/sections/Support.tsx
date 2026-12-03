import { BookOpen, LifeBuoy, Users, Wallet } from 'lucide-react'
import './sections.css'

const ITEMS = [
  { Icon: LifeBuoy, title: 'Support', body: 'Questions about your link or rewards? Reach the ReferX team.' },
  { Icon: BookOpen, title: 'Guides', body: 'Short how-tos for sharing your link in the places that work best.' },
  { Icon: Users, title: 'Community', body: 'Swap tips with other people growing their referrals.' },
  { Icon: Wallet, title: 'Payout help', body: 'Help with getting your rewards out when you are ready.' },
]

export function Support() {
  return (
    <section className="v2s-section" aria-labelledby="v2s-support-h">
      <div className="v2s-wrap">
        <h2 id="v2s-support-h" className="v2s-h2">
          Help when you need it
        </h2>
        <div className="v2s-support">
          {ITEMS.map(({ Icon, title, body }) => (
            <div key={title}>
              <span className="v2s-icon" aria-hidden>
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
