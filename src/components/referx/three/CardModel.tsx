import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeCardFace, makeHologram } from './textures'
import { usePresence } from './usePresence'

const W = 3.5
const H = 2.2
const R = 0.17
const D = 0.05

function cardGeometry() {
  const s = new THREE.Shape()
  const x = -W / 2
  const y = -H / 2
  s.moveTo(x + R, y)
  s.lineTo(x + W - R, y)
  s.quadraticCurveTo(x + W, y, x + W, y + R)
  s.lineTo(x + W, y + H - R)
  s.quadraticCurveTo(x + W, y + H, x + W - R, y + H)
  s.lineTo(x + R, y + H)
  s.quadraticCurveTo(x, y + H, x, y + H - R)
  s.lineTo(x, y + R)
  s.quadraticCurveTo(x, y, x + R, y)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: D,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 24,
  })
  g.translate(0, 0, -D / 2)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H)
  }
  uv.needsUpdate = true
  return g
}

export function CardModel({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { group } = usePresence(active, 1.02)
  const floatRef = useRef<THREE.Group>(null)

  const geo = useMemo(() => cardGeometry(), [])
  const art = useMemo(() => makeCardFace(), [])
  const holo = useMemo(() => makeHologram(), [])
  const mats = useMemo(
    () => [
      new THREE.MeshPhysicalMaterial({
        map: art.map,
        bumpMap: art.bump,
        bumpScale: 1.6,
        roughness: 0.3,
        metalness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
      new THREE.MeshPhysicalMaterial({ color: '#2a2024', roughness: 0.3, metalness: 0.7 }),
    ],
    [art],
  )

  useFrame((state) => {
    const now = state.clock.elapsedTime
    const f = floatRef.current
    if (f) {
      f.position.y = Math.sin(now * 0.9 + 2) * 0.1
      // sway only, so the blank back is never shown
      f.rotation.y = reduced ? -0.25 : Math.sin(now * 0.55) * 0.55
      f.rotation.x = Math.sin(now * 0.7) * 0.06 - 0.08
      f.rotation.z = 0.08 + Math.sin(now * 0.45) * 0.04
    }
  })

  return (
    <group ref={group}>
      <group ref={floatRef}>
        <mesh geometry={geo} material={mats} />
        {/* holographic security patch with thin-film iridescence */}
        <mesh position={[1.12, -0.6, D / 2 + 0.014]}>
          <planeGeometry args={[0.62, 0.46]} />
          <meshPhysicalMaterial
            map={holo}
            iridescence={1}
            iridescenceIOR={1.7}
            iridescenceThicknessRange={[200, 700]}
            metalness={0.7}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      </group>
    </group>
  )
}
