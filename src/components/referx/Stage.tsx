import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { GiftModel } from './three/GiftModel'
import { CoinsModel } from './three/CoinsModel'
import { CardModel } from './three/CardModel'

// Where each object's shadow should land: coins rest on the ground, the gift and card hover.
const SHADOW_Y = [-2.0, -1.12, -2.1]

function GroundShadow({ active }: { active: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current)
      ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, SHADOW_Y[active], 5, Math.min(dt, 0.05))
  })
  return (
    <group ref={ref} position={[0, SHADOW_Y[0], 0]}>
      <ContactShadows opacity={0.6} scale={11} blur={2.4} far={4.5} color="#000000" />
    </group>
  )
}

export default function Stage({ active }: { active: number }) {
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0.3, 9], fov: 36 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden
    >
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.6}
        color="#ffd6a8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-6, 2, -3]} intensity={1.5} color="#ff8a4a" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4.5} color="#fff3df" position={[-5, 3, 4]} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={3.5} color="#fff8ee" position={[5, 2, 5]} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 6, -2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#ffb070" position={[6, 0, -4]} scale={[2, 8, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#ff8a4a" position={[0, -3, 3]} scale={5} />
      </Environment>

      <group position={[0, -0.2, 0]}>
        <GiftModel active={active === 0} reduced={reduced} />
        <CoinsModel active={active === 1} reduced={reduced} />
        <CardModel active={active === 2} reduced={reduced} />
      </group>

      <GroundShadow active={active} />
    </Canvas>
  )
}
