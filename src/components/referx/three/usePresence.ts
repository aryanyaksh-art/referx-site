import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Drives a model's enter/exit between hero slides.
 * Enters slower (ease-out feel), leaves faster, spinning as it goes.
 * `since` is the clock time the model became active (for per-model timelines).
 * Also switches on shadow casting/receiving for every mesh inside the model.
 */
export function usePresence(active: boolean, base = 1) {
  const group = useRef<THREE.Group>(null)
  const vis = useRef(0)
  const since = useRef(-1)

  useEffect(() => {
    group.current?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    vis.current = THREE.MathUtils.damp(vis.current, active ? 1 : 0, active ? 4.2 : 9, Math.min(dt, 0.05))
    if (active && since.current < 0) since.current = state.clock.elapsedTime + 0.3
    if (!active && vis.current < 0.02) since.current = -1

    const v = vis.current
    g.visible = v > 0.01
    g.scale.setScalar(Math.max(v, 0.0001) * base)
    g.position.y = (1 - v) * -1.4
    g.rotation.y = (1 - v) * Math.PI * (active ? -1.2 : 1.2)
  })

  return { group, vis, since }
}
