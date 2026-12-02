import * as THREE from 'three'

/** Deterministic pseudo-random in [0,1) so render stays pure. */
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d')! }
}

function finish(c: HTMLCanvasElement, opts: { color?: boolean; repeat?: [number, number] } = {}) {
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  if (opts.color) t.colorSpace = THREE.SRGBColorSpace
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...opts.repeat)
  }
  t.needsUpdate = true
  return t
}

function noiseInto(g: CanvasRenderingContext2D, size: number, lo: number, hi: number, seed = 0) {
  const img = g.getImageData(0, 0, size, size)
  for (let i = 0; i < size * size; i++) {
    const v = lo + rand(i + seed) * (hi - lo)
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
}

/** Fine grain, used as roughness + bump. */
export function makeGrain(size = 256, repeat = 4) {
  const { c, g } = canvas(size, size)
  noiseInto(g, size, 150, 255)
  return finish(c, { repeat: [repeat, repeat] })
}

/** Gift paper: orange with a tiny embossed diamond lattice. */
export function makePaper(base = '#e8571f') {
  const s = 256
  const col = canvas(s, s)
  const bump = canvas(s, s)
  col.g.fillStyle = base
  col.g.fillRect(0, 0, s, s)
  bump.g.fillStyle = '#808080'
  bump.g.fillRect(0, 0, s, s)
  const step = 32
  for (let y = 0; y < s; y += step) {
    for (let x = 0; x < s; x += step) {
      for (const [ox, oy] of [[0, 0], [step / 2, step / 2]]) {
        const cx = x + ox
        const cy = y + oy
        for (const [ctx, fill] of [[col.g, 'rgba(255,225,190,0.16)'], [bump.g, '#d8d8d8']] as const) {
          ctx.fillStyle = fill
          ctx.beginPath()
          ctx.moveTo(cx, cy - 5)
          ctx.lineTo(cx + 5, cy)
          ctx.lineTo(cx, cy + 5)
          ctx.lineTo(cx - 5, cy)
          ctx.closePath()
          ctx.fill()
        }
      }
    }
  }
  // soft handling creases: a few long, faint dark/light line pairs
  for (let i = 0; i < 7; i++) {
    const x0 = rand(i * 3 + 1) * s
    const y0 = rand(i * 3 + 2) * s
    const ang = rand(i * 3 + 3) * Math.PI
    const len = 80 + rand(i + 40) * 160
    const dx = Math.cos(ang) * len
    const dy = Math.sin(ang) * len
    bump.g.lineCap = 'round'
    bump.g.strokeStyle = 'rgba(40,40,40,0.55)'
    bump.g.lineWidth = 2
    bump.g.beginPath()
    bump.g.moveTo(x0, y0)
    bump.g.lineTo(x0 + dx, y0 + dy)
    bump.g.stroke()
    bump.g.strokeStyle = 'rgba(255,255,255,0.4)'
    bump.g.beginPath()
    bump.g.moveTo(x0 + 2, y0 + 2)
    bump.g.lineTo(x0 + dx + 2, y0 + dy + 2)
    bump.g.stroke()
    col.g.strokeStyle = 'rgba(90,20,0,0.10)'
    col.g.lineWidth = 3
    col.g.beginPath()
    col.g.moveTo(x0, y0)
    col.g.lineTo(x0 + dx, y0 + dy)
    col.g.stroke()
  }
  // fibre noise on the bump
  const img = bump.g.getImageData(0, 0, s, s)
  for (let i = 0; i < s * s; i++) {
    const n = (rand(i + 7) - 0.5) * 26
    img.data[i * 4] = Math.min(255, Math.max(0, img.data[i * 4] + n))
    img.data[i * 4 + 1] = img.data[i * 4]
    img.data[i * 4 + 2] = img.data[i * 4]
  }
  bump.g.putImageData(img, 0, 0)
  return { map: finish(col.c, { color: true, repeat: [3, 3] }), bump: finish(bump.c, { repeat: [3, 3] }) }
}

/** Satin ribbon weave: warp and weft threads. */
export function makeWeave() {
  const s = 128
  const { c, g } = canvas(s, s)
  g.fillStyle = '#707070'
  g.fillRect(0, 0, s, s)
  const t = 4
  for (let y = 0; y < s; y += t * 2) {
    g.fillStyle = '#c4c4c4'
    g.fillRect(0, y, s, t - 1)
  }
  for (let x = 0; x < s; x += t * 2) {
    g.fillStyle = 'rgba(30,30,30,0.35)'
    g.fillRect(x, 0, 1, s)
  }
  return finish(c, { repeat: [3, 14] })
}

/** Milled coin edge. */
export function makeRim() {
  const w = 1024
  const h = 16
  const { c, g } = canvas(w, h)
  g.fillStyle = '#606060'
  g.fillRect(0, 0, w, h)
  const ridges = 150
  for (let i = 0; i < ridges; i++) {
    g.fillStyle = '#f0f0f0'
    g.fillRect((i / ridges) * w, 0, (w / ridges) * 0.45, h)
  }
  return finish(c)
}

/** Coin face (colour + emboss bump with wear). */
export function makeCoinFace() {
  const s = 512
  const col = canvas(s, s)
  const g = col.g
  const grad = g.createRadialGradient(s * 0.4, s * 0.35, s * 0.05, s / 2, s / 2, s * 0.72)
  grad.addColorStop(0, '#ffe7a8')
  grad.addColorStop(0.55, '#f0b13a')
  grad.addColorStop(1, '#b9791c')
  g.fillStyle = grad
  g.fillRect(0, 0, s, s)

  const bump = canvas(s, s)
  const b = bump.g
  b.fillStyle = '#707070'
  b.fillRect(0, 0, s, s)

  const both = (fn: (ctx: CanvasRenderingContext2D, isBump: boolean) => void) => {
    fn(g, false)
    fn(b, true)
  }
  const ring = (r: number, w: number, tone: string, toneBump: string) =>
    both((ctx, isBump) => {
      ctx.strokeStyle = isBump ? toneBump : tone
      ctx.lineWidth = w
      ctx.beginPath()
      ctx.arc(s / 2, s / 2, r, 0, Math.PI * 2)
      ctx.stroke()
    })
  ring(s * 0.465, 20, '#fff0c2', '#ffffff')
  ring(s * 0.405, 5, '#9a6212', '#262626')
  ring(s * 0.3, 3, '#a56a14', '#303030')

  both((ctx, isBump) => {
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2
      ctx.fillStyle = isBump ? '#ffffff' : '#fff0c2'
      ctx.beginPath()
      ctx.arc(s / 2 + Math.cos(a) * s * 0.35, s / 2 + Math.sin(a) * s * 0.35, 4, 0, Math.PI * 2)
      ctx.fill()
    }
    // laurel-like tick marks inside
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      ctx.save()
      ctx.translate(s / 2 + Math.cos(a) * s * 0.265, s / 2 + Math.sin(a) * s * 0.265)
      ctx.rotate(a)
      ctx.fillStyle = isBump ? '#d0d0d0' : '#c78a22'
      ctx.fillRect(-9, -2, 18, 4)
      ctx.restore()
    }
    ctx.fillStyle = isBump ? '#ffffff' : '#8a5410'
    ctx.font = '700 220px "Hanken Grotesk Variable", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('R', s / 2, s / 2 + 12)
  })

  // wear: micro scratches
  for (let i = 0; i < 90; i++) {
    const x = rand(i) * s
    const y = rand(i + 50) * s
    const len = 10 + rand(i + 99) * 50
    const ang = rand(i + 7) * Math.PI
    for (const [ctx, style] of [[g, 'rgba(255,240,200,0.18)'], [b, 'rgba(255,255,255,0.25)']] as const) {
      ctx.strokeStyle = style
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len)
      ctx.stroke()
    }
  }
  return { map: finish(col.c, { color: true }), bump: finish(bump.c) }
}

/** Gift tag artwork. */
export function makeTag() {
  const w = 320
  const h = 200
  const { c, g } = canvas(w, h)
  const draw = () => {
    g.fillStyle = '#f6ead5'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(180,90,40,0.5)'
    g.lineWidth = 3
    g.strokeRect(12, 12, w - 24, h - 24)
    g.fillStyle = '#e8571f'
    g.font = '86px Yellowtail, cursive'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('ReferX', w / 2 + 14, h / 2 - 6)
    g.fillStyle = '#7a4a2e'
    g.font = '500 20px "Hanken Grotesk Variable", system-ui, sans-serif'
    g.fillText('YOUR LINK, YOUR REWARDS', w / 2 + 14, h - 40)
    g.fillStyle = '#2a140a'
    g.beginPath()
    g.arc(34, h / 2, 9, 0, Math.PI * 2)
    g.fill()
  }
  draw()
  const tex = finish(c, { color: true })
  if (document.fonts) {
    Promise.all([document.fonts.load('86px Yellowtail'), document.fonts.load('500 20px "Hanken Grotesk Variable"')])
      .then(() => {
        draw()
        tex.needsUpdate = true
      })
      .catch(() => undefined)
  }
  return tex
}

/** Holographic security patch for the card. */
export function makeHologram() {
  const s = 256
  const { c, g } = canvas(s, s)
  const grad = g.createLinearGradient(0, 0, s, s)
  ;['#ff9ad5', '#9ad8ff', '#b9ff9a', '#ffe79a', '#d29aff'].forEach((col, i, a) => grad.addColorStop(i / (a.length - 1), col))
  g.fillStyle = grad
  g.fillRect(0, 0, s, s)
  g.strokeStyle = 'rgba(255,255,255,0.55)'
  g.lineWidth = 2
  for (let r = 14; r < 130; r += 9) {
    g.beginPath()
    g.arc(s / 2, s / 2, r, 0, Math.PI * 2)
    g.stroke()
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI
    g.beginPath()
    g.moveTo(s / 2 - Math.cos(a) * 120, s / 2 - Math.sin(a) * 120)
    g.lineTo(s / 2 + Math.cos(a) * 120, s / 2 + Math.sin(a) * 120)
    g.stroke()
  }
  return finish(c, { color: true })
}

/** Rewards card artwork: colour + emboss bump. Redraws once fonts have loaded. */
export function makeCardFace() {
  const W = 1024
  const H = 646
  const col = canvas(W, H)
  const bmp = canvas(W, H)
  const g = col.g
  const b = bmp.g
  const map = finish(col.c, { color: true })
  const bump = finish(bmp.c)

  const draw = () => {
    const grad = g.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#3a2f33')
    grad.addColorStop(0.55, '#1d1619')
    grad.addColorStop(1, '#0b0709')
    g.fillStyle = grad
    g.fillRect(0, 0, W, H)
    b.fillStyle = '#808080'
    b.fillRect(0, 0, W, H)

    // brushed-metal micro lines
    for (let y = 0; y < H; y += 2) {
      const a = rand(y) * 0.05
      g.fillStyle = `rgba(255,255,255,${a})`
      g.fillRect(0, y, W, 1)
      b.fillStyle = `rgba(255,255,255,${rand(y + 3) * 0.12})`
      b.fillRect(0, y, W, 1)
    }

    // guilloche arcs
    for (let i = 0; i < 14; i++) {
      g.strokeStyle = `rgba(242,193,90,${0.07 + i * 0.006})`
      g.lineWidth = 1.5
      g.beginPath()
      g.arc(W * 0.9, H * 1.15, 140 + i * 48, Math.PI, Math.PI * 1.92)
      g.stroke()
      b.strokeStyle = '#a8a8a8'
      b.lineWidth = 1.5
      b.beginPath()
      b.arc(W * 0.9, H * 1.15, 140 + i * 48, Math.PI, Math.PI * 1.92)
      b.stroke()
    }

    const sheen = g.createLinearGradient(0, 0, W, 0)
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)')
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)')
    g.fillStyle = sheen
    g.fillRect(0, 0, W, H)

    // wordmark
    g.fillStyle = '#f2c15a'
    g.font = '150px Yellowtail, cursive'
    g.textBaseline = 'alphabetic'
    g.textAlign = 'left'
    g.fillText('ReferX', 70, 175)
    b.fillStyle = '#ffffff'
    b.font = '150px Yellowtail, cursive'
    b.fillText('ReferX', 70, 175)

    // chip
    const cx = 80
    const cy = 262
    g.fillStyle = '#e9b24a'
    g.beginPath()
    g.roundRect(cx, cy, 150, 112, 18)
    g.fill()
    const chipGrad = g.createLinearGradient(cx, cy, cx + 150, cy + 112)
    chipGrad.addColorStop(0, 'rgba(255,255,255,0.35)')
    chipGrad.addColorStop(1, 'rgba(0,0,0,0.15)')
    g.fillStyle = chipGrad
    g.fill()
    b.fillStyle = '#c0c0c0'
    b.beginPath()
    b.roundRect(cx, cy, 150, 112, 18)
    b.fill()
    for (const [ctx, style, lw] of [[g, 'rgba(110,70,10,0.7)', 3], [b, '#303030', 4]] as const) {
      ctx.strokeStyle = style
      ctx.lineWidth = lw
      ctx.beginPath()
      ctx.moveTo(cx, cy + 37); ctx.lineTo(cx + 150, cy + 37)
      ctx.moveTo(cx, cy + 75); ctx.lineTo(cx + 150, cy + 75)
      ctx.moveTo(cx + 55, cy); ctx.lineTo(cx + 55, cy + 112)
      ctx.moveTo(cx + 95, cy); ctx.lineTo(cx + 95, cy + 112)
      ctx.stroke()
    }

    // contactless
    for (const [ctx, style] of [[g, 'rgba(242,205,130,0.95)'], [b, '#ffffff']] as const) {
      ctx.strokeStyle = style
      ctx.lineWidth = 7
      ctx.lineCap = 'round'
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.arc(300, 318, 22 + i * 18, -0.8, 0.8)
        ctx.stroke()
      }
    }

    // embossed number, validity, name
    for (const [ctx, fill] of [[g, 'rgba(242,205,130,0.97)'], [b, '#ffffff']] as const) {
      ctx.fillStyle = fill
      ctx.font = '600 56px "Hanken Grotesk Variable", system-ui, sans-serif'
      ctx.fillText('4829  0136  7752  2026', 70, 478)
      ctx.font = '500 22px "Hanken Grotesk Variable", system-ui, sans-serif'
      ctx.fillText('VALID THRU', 70, 532)
      ctx.font = '600 30px "Hanken Grotesk Variable", system-ui, sans-serif'
      ctx.fillText('12/29', 215, 534)
      ctx.font = '600 32px "Hanken Grotesk Variable", system-ui, sans-serif'
      ctx.fillText('YOUR NAME', 70, 590)
    }
    g.fillStyle = 'rgba(242,205,130,0.85)'
    g.font = '500 22px "Hanken Grotesk Variable", system-ui, sans-serif'
    g.textAlign = 'right'
    g.fillText('R E W A R D S', W - 70, 590)
    g.textAlign = 'left'

    map.needsUpdate = true
    bump.needsUpdate = true
  }

  draw()
  if (typeof document !== 'undefined' && document.fonts) {
    Promise.all([
      document.fonts.load('150px Yellowtail'),
      document.fonts.load('600 56px "Hanken Grotesk Variable"'),
    ])
      .then(draw)
      .catch(() => undefined)
  }
  return { map, bump }
}

/** Four-point star sparkle for glints on metal. */
export function makeSpark() {
  const s = 128
  const { c, g } = canvas(s, s)
  const glow = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  glow.addColorStop(0, 'rgba(255,248,220,1)')
  glow.addColorStop(0.18, 'rgba(255,230,160,0.6)')
  glow.addColorStop(1, 'rgba(255,200,100,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, s, s)
  g.fillStyle = 'rgba(255,250,230,0.95)'
  for (const [w, h] of [[2.5, s * 0.92], [s * 0.92, 2.5]]) {
    g.beginPath()
    g.ellipse(s / 2, s / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
    g.fill()
  }
  return finish(c, { color: true })
}
