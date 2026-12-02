export type Slide = {
  key: 'share' | 'earn' | 'cashout'
  /** Headline is split around the 3D object: left word, gap, right word. */
  left: string
  right: string
  /** Width of the gap in the middle, in vw, sized to the object. */
  gap: number
  /** Background glow behind the object. */
  glow: string
  titleScript: string
  titleRest: string
  body: string
  cta: string
}

// Placeholder copy: no product claims beyond what ReferX is (refer, share a link, earn rewards).
export const SLIDES: Slide[] = [
  {
    key: 'share',
    left: 'Share',
    right: 'Earn',
    gap: 27,
    glow: 'rgba(255, 143, 163, 0.3)',
    titleScript: 'Share',
    titleRest: 'your link',
    body: 'Create your personal ReferX link and send it anywhere. Friends who join through it count toward your rewards.',
    cta: 'How Sharing Works',
  },
  {
    key: 'earn',
    left: 'Stack',
    right: 'Up',
    gap: 24,
    glow: 'rgba(242, 179, 61, 0.28)',
    titleScript: 'Earn',
    titleRest: 'from every join',
    body: 'Every friend who signs up through your link is tracked, so you can watch your rewards build up.',
    cta: 'See the Rewards',
  },
  {
    key: 'cashout',
    left: 'Cash',
    right: 'Out',
    gap: 26,
    glow: 'rgba(232, 87, 31, 0.34)',
    titleScript: 'Cash',
    titleRest: 'out',
    body: 'Turn what you have earned into something you can spend, whenever you are ready.',
    cta: 'About Payouts',
  },
]
