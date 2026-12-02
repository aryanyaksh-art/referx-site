import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { makePaper, makeTag, makeWeave, rand } from './textures'
import { bowLoopCurve, ribbonStrip, twistedSide } from './ribbon'
import { usePresence } from './usePresence'

/* Timeline (seconds after the model becomes active):
   idle float -> anticipation shake -> pop open (flash, bow jiggle) -> burst -> fast close */
const CYCLE = 9
const OPEN_AT = 2.2
const HOLD = 3.3
const LIFE = 3.4

type Kind = 'coin' | 'card' | 'link' | 'confetti'
type Item = { kind: Kind; color: string; vel: THREE.Vector3; spin: THREE.Vector3; delay: number; size: number }

const CONFETTI = ['#ffd9a0', '#f2b33d', '#ff8fa3', '#ffffff', '#c43d0f', '#ff8fa3', '#f2b33d']
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeOutBack = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)
const easeIn = (t: number) => t * t * t

// Heavy things fall fast; paper confetti drifts down slowly like a parachute.
const GRAVITY: Record<Kind, number> = { coin: -4.5, link: -4.5, card: -3.2, confetti: -1.3 }
const SPEED: Record<Kind, number> = { coin: 1, link: 1, card: 0.95, confetti: 0.62 }

function buildItems(): Item[] {
  const kinds: Kind[] = [
    ...Array<Kind>(10).fill('coin'),
    ...Array<Kind>(6).fill('card'),
    ...Array<Kind>(6).fill('link'),
    ...Array<Kind>(34).fill('confetti'),
  ]
  return kinds.map((kind, i) => ({
    kind,
    color: CONFETTI[i % CONFETTI.length],
    vel: new THREE.Vector3(),
    spin: new THREE.Vector3(),
    delay: 0,
    size: 1,
  }))
}

function reseed(items: Item[]) {
  for (const it of items) {
    it.vel.set((Math.random() - 0.5) * 4.2, 2.9 + Math.random() * 1.6, (Math.random() - 0.3) * 2.4)
    it.spin.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9)
    it.delay = Math.random() * 0.55
    it.size = 0.8 + Math.random() * 0.45
  }
}

function Reward({ item }: { item: Item }) {
  switch (item.kind) {
    case 'coin':
      return (
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 40]} />
          <meshStandardMaterial color="#f2b33d" metalness={0.9} roughness={0.28} />
        </mesh>
      )
    case 'card':
      return (
        <group>
          <RoundedBox args={[0.56, 0.35, 0.02]} radius={0.025} smoothness={3}>
            <meshStandardMaterial color="#f8efe0" roughness={0.5} />
          </RoundedBox>
          <mesh position={[0, 0.06, 0.012]}>
            <planeGeometry args={[0.56, 0.07]} />
            <meshStandardMaterial color="#2a140a" roughness={0.6} />
          </mesh>
          <mesh position={[-0.16, -0.08, 0.012]}>
            <planeGeometry args={[0.14, 0.09]} />
            <meshStandardMaterial color="#e8571f" roughness={0.4} />
          </mesh>
        </group>
      )
    case 'link':
      return (
        <group>
          <mesh scale={[1.5, 1, 1]}>
            <torusGeometry args={[0.13, 0.04, 14, 28]} />
            <meshStandardMaterial color="#ffd9a0" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh scale={[1.5, 1, 1]} rotation={[0, Math.PI / 2, 0]} position={[0.14, 0, 0]}>
            <torusGeometry args={[0.13, 0.04, 14, 28]} />
            <meshStandardMaterial color="#ffd9a0" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      )
    default:
      return (
        <mesh>
          <planeGeometry args={[0.1, 0.18]} />
          <meshStandardMaterial color={item.color} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
      )
  }
}

export function GiftModel({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { group, since } = usePresence(active, 0.92)
  const items = useMemo(() => buildItems(), [])
  const seeded = useRef(-1)

  const paper = useMemo(() => makePaper('#ee6f8a'), [])
  const weave = useMemo(() => makeWeave(), [])
  const tagTex = useMemo(() => makeTag(), [])

  // Classic bow: two big side loops, two smaller front/back loops, symmetric and tidy.
  // Loops are bands (width along Z) tilted up from the knot. Tails follow the ribbon
  // along the lid, over the front edge, and hang down the face.
  const bow = useMemo(() => {
    const zAxis = new THREE.Vector3(0, 0, 1)
    const loops = [
      { len: 1.2, h: 0.5, w: 0.36, rotY: 0, rotZ: 0.5, twist: 0.12, phase: 0.0 },
      { len: 1.2, h: 0.5, w: 0.36, rotY: Math.PI, rotZ: 0.5, twist: 0.12, phase: 1.0 },
      { len: 0.82, h: 0.38, w: 0.3, rotY: Math.PI / 2, rotZ: 0.75, twist: 0.1, phase: 0.5 },
      { len: 0.82, h: 0.38, w: 0.3, rotY: -Math.PI / 2, rotZ: 0.75, twist: 0.1, phase: 1.5 },
    ].map((l) => ({
      ...l,
      geo: ribbonStrip(bowLoopCurve(l.len, l.h), l.w, 120, twistedSide(zAxis, l.twist, l.phase), 0.01, 5, 0.034),
    }))

    const tailCurve = (x0: number, x1: number) =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(x0 * 0.4, 0.0, 0.08),
          new THREE.Vector3(x0 * 0.7, 0.0, 0.55),
          new THREE.Vector3(x0 * 0.95, 0.0, 0.98),
          new THREE.Vector3(x1 * 0.98, -0.035, 1.1),
          new THREE.Vector3(x1, -0.15, 1.138),
          new THREE.Vector3(x1 * 1.02, -0.42, 1.142),
          new THREE.Vector3(x1 * 1.06, -0.66, 1.146),
        ],
        false,
        'centripetal',
      )
    const tailSide = (tan: THREE.Vector3, t: number) => {
      const k = smooth(0.5, 0.75, t)
      const ref = new THREE.Vector3(0, 1 - k, k).normalize()
      return new THREE.Vector3().crossVectors(tan, ref)
    }
    // short stiff cord from the knot to the tag
    const cord = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0.1),
        new THREE.Vector3(0.18, 0.0, 0.3),
        new THREE.Vector3(0.38, 0.0, 0.46),
      ]),
      20,
      0.008,
      6,
      false,
    )
    return {
      loops,
      cord,
      tails: [
        ribbonStrip(tailCurve(0.1, 0.14), 0.24, 80, tailSide, 0.006, 4, 0.03),
        ribbonStrip(tailCurve(-0.1, -0.14), 0.24, 80, tailSide, 0.006, 4, 0.03),
      ],
    }
  }, [])

  // crumpled tissue paper filling the open box
  const tissue = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.82, 1.82, 36, 36)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      const y =
        0.05 * Math.sin(x * 6.2 + z * 2.4) +
        0.035 * Math.sin(z * 8.1 - x * 3.3) +
        0.02 * Math.sin((x + z) * 14) +
        (rand(i) - 0.5) * 0.012
      p.setY(i, y)
    }
    g.computeVertexNormals()
    return g
  }, [])

  const floatRef = useRef<THREE.Group>(null)
  const baseRef = useRef<THREE.Group>(null)
  const lidRef = useRef<THREE.Group>(null)
  const bowRef = useRef<THREE.Group>(null)
  const innerLight = useRef<THREE.PointLight>(null)
  const itemRefs = useRef<(THREE.Group | null)[]>([])

  useFrame((state) => {
    const now = state.clock.elapsedTime
    const local = reduced || since.current < 0 ? 0 : Math.max(0, now - since.current)
    const cycle = Math.floor(local / CYCLE)
    const t = reduced ? 0 : local % CYCLE

    if (seeded.current !== cycle) {
      reseed(items)
      seeded.current = cycle
    }

    const f = floatRef.current
    if (f) {
      f.position.y = Math.sin(now * 0.9) * 0.1
      f.rotation.y = reduced ? 0.5 : now * 0.28
      f.rotation.x = Math.sin(now * 0.6) * 0.05 + 0.18
      f.rotation.z = Math.sin(now * 0.5) * 0.035
    }

    let open = 0
    let squash = 1
    let shake = 0
    const pre = OPEN_AT - 0.55
    if (t >= pre && t < OPEN_AT) {
      const p = smooth(pre, OPEN_AT, t)
      squash = 1 - 0.07 * p
      shake = Math.sin(t * 55) * 0.025 * p
    } else if (t >= OPEN_AT && t < OPEN_AT + 0.65) {
      const p = clamp01((t - OPEN_AT) / 0.65)
      open = easeOutBack(p)
      squash = 1 + 0.09 * (1 - p)
    } else if (t >= OPEN_AT + 0.65 && t < OPEN_AT + HOLD) {
      open = 1
    } else if (t >= OPEN_AT + HOLD && t < OPEN_AT + HOLD + 0.45) {
      open = 1 - easeIn(clamp01((t - (OPEN_AT + HOLD)) / 0.45))
    }
    if (baseRef.current) baseRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
    if (lidRef.current) {
      lidRef.current.rotation.x = -1.2 * open
      lidRef.current.rotation.z = shake
      lidRef.current.position.y = 0.04 * open
    }

    // secondary motion: the bow wobbles and settles after the lid pops
    const dtp = t - OPEN_AT
    if (bowRef.current) {
      const amp = dtp > 0 && !reduced ? Math.exp(-dtp * 3.4) : 0
      bowRef.current.rotation.z = Math.sin(dtp * 20) * 0.1 * amp
      bowRef.current.scale.set(1, 1 + Math.sin(dtp * 26) * 0.06 * amp, 1)
    }
    // warm light spills out, with a brief flash at the pop
    if (innerLight.current) {
      const flash = dtp > 0 && !reduced ? Math.exp(-dtp * 7) * 16 : 0
      innerLight.current.intensity = Math.max(0, open) * 9 + flash
    }

    items.forEach((it, i) => {
      const g = itemRefs.current[i]
      if (!g) return
      const dt = t - (OPEN_AT + 0.08 + it.delay)
      if (dt < 0 || dt > LIFE || reduced) {
        g.visible = false
        return
      }
      g.visible = true
      const sp = SPEED[it.kind]
      const grav = GRAVITY[it.kind]
      g.position.set(it.vel.x * sp * dt, 0.45 + it.vel.y * sp * dt + 0.5 * grav * dt * dt, it.vel.z * sp * dt)
      if (it.kind === 'confetti') {
        // paper flutters and sways as it falls
        g.position.x += Math.sin(dt * 5 + i) * 0.12 * dt
        g.rotation.set(it.spin.x * dt + Math.sin(dt * 7 + i) * 0.9, it.spin.y * dt, it.spin.z * 0.5 * dt)
      } else {
        g.rotation.set(it.spin.x * dt, it.spin.y * dt, it.spin.z * dt)
      }
      const s = it.size * smooth(0, 0.15, dt) * (1 - smooth(LIFE - 0.8, LIFE, dt))
      g.scale.setScalar(Math.max(s, 0.0001))
    })
  })

  const paperMat = {
    color: '#ffffff',
    map: paper.map,
    bumpMap: paper.bump,
    bumpScale: 1.2,
    roughness: 0.52,
    clearcoat: 0.5,
    clearcoatRoughness: 0.28,
  } as const
  // satin: stretched highlights (anisotropy), fine weave, soft sheen
  const satin = {
    color: '#f2c15a',
    roughness: 0.3,
    metalness: 0.05,
    bumpMap: weave,
    bumpScale: 0.5,
    anisotropy: 0.85,
    anisotropyRotation: Math.PI / 2,
    sheen: 1,
    sheenColor: new THREE.Color('#ffe7a8'),
    sheenRoughness: 0.3,
    clearcoat: 0.12,
  } as const

  return (
    <group ref={group}>
      <group ref={floatRef}>
        {/* base box, wrapped in paper with a satin band each way */}
        <group ref={baseRef} position={[0, -0.7, 0]}>
          <RoundedBox args={[2, 1.4, 2]} radius={0.07} smoothness={5}>
            <meshPhysicalMaterial {...paperMat} />
          </RoundedBox>
          <RoundedBox args={[0.4, 1.45, 2.06]} radius={0.028} smoothness={4}>
            <meshPhysicalMaterial {...satin} />
          </RoundedBox>
          <RoundedBox args={[2.06, 1.45, 0.4]} radius={0.028} smoothness={4}>
            <meshPhysicalMaterial {...satin} />
          </RoundedBox>
          {/* tissue paper inside, two layers */}
          <mesh geometry={tissue} position={[0, 0.69, 0]}>
            <meshStandardMaterial color="#f9e9d2" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={tissue} position={[0.02, 0.66, 0.02]} rotation={[0, 0.9, 0]} scale={[0.96, 1, 0.96]}>
            <meshStandardMaterial color="#ffc2cf" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <pointLight ref={innerLight} position={[0, 0.25, 0]} color="#ffa45c" intensity={0} distance={5} decay={2} />

        {/* lid, hinged at the back edge */}
        <group ref={lidRef} position={[0, 0, -1.07]}>
          <group position={[0, 0.25, 1.07]}>
            <RoundedBox args={[2.14, 0.5, 2.14]} radius={0.07} smoothness={5}>
              <meshPhysicalMaterial {...paperMat} />
            </RoundedBox>
            {/* cream lining so the underside looks like a finished lid when it opens */}
            <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.0, 2.0]} />
              <meshStandardMaterial color="#ffd9e0" roughness={0.85} />
            </mesh>
            {/* dark lip under the lid so the seam reads as a real gap */}
            <mesh position={[0, -0.245, 0]}>
              <boxGeometry args={[2.08, 0.04, 2.08]} />
              <meshStandardMaterial color="#2a0f05" roughness={0.9} />
            </mesh>
            <RoundedBox args={[0.42, 0.55, 2.2]} radius={0.028} smoothness={4}>
              <meshPhysicalMaterial {...satin} />
            </RoundedBox>
            <RoundedBox args={[2.2, 0.55, 0.42]} radius={0.028} smoothness={4}>
              <meshPhysicalMaterial {...satin} />
            </RoundedBox>

            {/* tails: lie on the ribbon, bend over the front edge, hang down */}
            <group position={[0, 0.29, 0]}>
              {bow.tails.map((g, i) => (
                <mesh key={`t${i}`} geometry={g}>
                  <meshPhysicalMaterial {...satin} side={THREE.DoubleSide} />
                </mesh>
              ))}
            </group>

            {/* bow: loops + padded knot (wobbles after the pop) */}
            <group ref={bowRef} position={[0, 0.33, 0]}>
              {bow.loops.map((l, i) => (
                <mesh key={i} geometry={l.geo} rotation={[0, l.rotY, l.rotZ]} position={[0, i * 0.006, 0]}>
                  <meshPhysicalMaterial {...satin} side={THREE.DoubleSide} />
                </mesh>
              ))}
              <RoundedBox args={[0.34, 0.3, 0.38]} radius={0.11} smoothness={5} position={[0, 0.02, 0]}>
                <meshPhysicalMaterial {...satin} />
              </RoundedBox>
              {/* wrap band around the knot */}
              <RoundedBox args={[0.24, 0.36, 0.42]} radius={0.07} smoothness={4} position={[0, 0.02, 0]}>
                <meshPhysicalMaterial {...satin} />
              </RoundedBox>
            </group>

            {/* gift tag resting on the lid, tied to the knot with a short cord */}
            <group position={[0.18, 0.285, 0.12]}>
              <mesh geometry={bow.cord}>
                <meshStandardMaterial color="#e8d3b0" roughness={0.8} />
              </mesh>
              <group position={[0.62, 0.012, 0.56]} rotation={[-Math.PI / 2, 0, -0.55]}>
                <RoundedBox args={[0.62, 0.4, 0.015]} radius={0.02} smoothness={3}>
                  <meshStandardMaterial map={tagTex} roughness={0.78} />
                </RoundedBox>
              </group>
            </group>
          </group>
        </group>

        {items.map((it, i) => (
          <group
            key={i}
            ref={(node) => {
              itemRefs.current[i] = node
            }}
            visible={false}
          >
            <Reward item={it} />
          </group>
        ))}
      </group>
    </group>
  )
}
