import { Coins, Gift, Link as LinkIcon } from 'lucide-react'

const ITEMS = [
  { text: 'Share a link', Icon: LinkIcon },
  { text: 'Invite friends', Icon: Gift },
  { text: 'Earn rewards', Icon: Coins },
]

export function Marquee() {
  return (
    <div className="rx-marquee" aria-hidden>
      <div className="rx-marquee__track">
        {[0, 1].map((g) => (
          <div className="rx-marquee__group" key={g}>
            {Array.from({ length: 3 }).flatMap((_, r) =>
              ITEMS.map(({ text, Icon }) => (
                <span className="rx-marquee__item" key={`${g}-${r}-${text}`}>
                  {text}
                  <Icon />
                </span>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
