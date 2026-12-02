import * as THREE from 'three'

/**
 * Sweeps a flat band with real thickness along a curve.
 * `side` decides which way the band's width points (it can change along the curve to
 * make the ribbon twist). A small sine "fold" lifts the band off the curve for a fabric feel.
 */
export function ribbonStrip(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  segs: number,
  side: (tangent: THREE.Vector3, t: number) => THREE.Vector3,
  fold = 0,
  uvRepeat = 6,
  thickness = 0.022,
  taper?: (t: number) => number,
) {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const tan = new THREE.Vector3()
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  const push = (v: THREE.Vector3, u: number, w: number) => {
    pos.push(v.x, v.y, v.z)
    uv.push(u, w)
  }
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    curve.getPointAt(t, p)
    curve.getTangentAt(t, tan)
    const s = side(tan, t).normalize()
    n.crossVectors(tan, s).normalize()
    const lift = Math.sin(t * Math.PI * 6) * fold
    const base = p.clone().addScaledVector(n, lift)
    const u = t * uvRepeat
    const h = thickness / 2
    const w = taper ? width * taper(t) : width
    // 4 verts per ring: top-a, top-b, bottom-a, bottom-b
    push(base.clone().addScaledVector(s, w / 2).addScaledVector(n, h), u, 0)
    push(base.clone().addScaledVector(s, -w / 2).addScaledVector(n, h), u, 1)
    push(base.clone().addScaledVector(s, w / 2).addScaledVector(n, -h), u, 0)
    push(base.clone().addScaledVector(s, -w / 2).addScaledVector(n, -h), u, 1)
    if (i < segs) {
      const a = i * 4
      const b = (i + 1) * 4
      // top, bottom, left edge, right edge
      idx.push(a, a + 1, b, a + 1, b + 1, b)
      idx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3)
      idx.push(a, b, a + 2, a + 2, b, b + 2)
      idx.push(a + 1, a + 3, b + 1, a + 3, b + 3, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Teardrop loop of a bow in the XY plane, starting and ending at the knot (origin). */
export function bowLoopCurve(len = 1.05, height = 0.42) {
  const pts = [
    [0, 0],
    [len * 0.26, height * 0.78],
    [len * 0.68, height * 1.05],
    [len * 1.0, height * 0.35],
    [len * 0.99, -height * 0.5],
    [len * 0.64, -height * 1.0],
    [len * 0.24, -height * 0.7],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0))
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5)
}

/** Rotates the width vector around the tangent, so a band can twist like real ribbon. */
export function twistedSide(base: THREE.Vector3, turns: number, phase = 0) {
  const q = new THREE.Quaternion()
  return (tan: THREE.Vector3, t: number) => {
    q.setFromAxisAngle(tan, Math.sin(t * Math.PI * 2 + phase) * turns)
    return base.clone().applyQuaternion(q)
  }
}
