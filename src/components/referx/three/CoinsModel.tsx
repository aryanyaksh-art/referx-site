import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeCoinFace, makeRim, rand } from './textures'
import { usePresence } from './usePresence'

const R = 0.78
const H = 0.13
const PILES = [
  { x: -1.45, z: 0.15, n: 7 },
  { x: 0.05, z: -0.1, n: 10 },
  { x: 1.4, z: 0.2, n: 5 },
]
const TINTS = ['#ffffff', '#fff3df', '#ffe9c4', '#f6dcae']

export function CoinsModel({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { group } = usePresence(active, 1.15)
  const floatRef = useRef<THREE.Group>(null)
  const flipRef = useRef<THREE.Group>(null)

  const face = useMemo(() => makeCoinFace(), [])
  const rim = useMemo(() => makeRim(), [])

  // a few tinted material sets so no two coins look identical
  const sets = useMemo(
    () =>
      TINTS.map((tint) => {
        const faceMat = new THREE.MeshPhysicalMaterial({
          color: tint,
          map: face.map,
          bumpMap: face.bump,
          bumpScale: 0.9,
          metalness: 0.9,
          roughness: 0.28,
          clearcoat: 0.25,
        })
        const rimMat = new THREE.MeshPhysicalMaterial({
          color: '#f0b640',
          bumpMap: rim,
          bumpScale: 1.4,
          metalness: 0.92,
          roughness: 0.32,
        })
        return [rimMat, faceMat, faceMat]
      }),
    [face, rim],
  )
  const coinGeo = useMemo(() => new THREE.CylinderGeometry(R, R, H, 96, 1), [])

  const coins = useMemo(() => {
    const out: { pos: [number, number, number]; rotY: number; tilt: [number, number]; set: number }[] = []
    PILES.forEach((p, pi) => {
      for (let i = 0; i < p.n; i++) {
        const s = pi * 31 + i
        out.push({
          pos: [p.x + (rand(s) - 0.5) * 0.09, -0.95 + H / 2 + i * (H + 0.004), p.z + (rand(s + 9) - 0.5) * 0.09],
          rotY: rand(s + 3) * Math.PI * 2,
          tilt: [(rand(s + 5) - 0.5) * 0.04, (rand(s + 8) - 0.5) * 0.04],
          set: Math.floor(rand(s + 21) * TINTS.length),
        })
      }
    })
    return out
  }, [])

  useFrame((state) => {
    const now = state.clock.elapsedTime
    const f = floatRef.current
    if (f) {
      f.position.y = Math.sin(now * 0.9 + 1) * 0.08
      f.rotation.y = reduced ? 0.3 : Math.sin(now * 0.45) * 0.45
      f.rotation.x = 0.12 + Math.sin(now * 0.5) * 0.03
    }
    const c = flipRef.current
    if (c && !reduced) {
      c.rotation.y = now * 1.6
      c.position.y = 1.2 + Math.sin(now * 1.3) * 0.12
    }
  })

  return (
    <group ref={group}>
      <group ref={floatRef}>
        {coins.map((c, i) => (
          <mesh
            key={i}
            geometry={coinGeo}
            material={sets[c.set]}
            position={c.pos}
            rotation={[c.tilt[0], c.rotY, c.tilt[1]]}
          />
        ))}
        {/* loose coin leaning on the left pile */}
        <mesh
          geometry={coinGeo}
          material={sets[1]}
          position={[-0.6, -0.95 + R * 0.88, 0.75]}
          rotation={[1.2, 0.5, 0.3]}
        />
        {/* one coin spinning above the tallest pile */}
        <group ref={flipRef} position={[0.05, 1.2, -0.1]}>
          <mesh geometry={coinGeo} material={sets[0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      </group>
    </group>
  )
}
