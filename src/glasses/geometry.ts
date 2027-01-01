import {
  BufferGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Shape,
  TubeGeometry,
  Vector3,
} from 'three'

export const SHIELD = {
  radius: 1.18,
  wrap: 1.08,
  top: 0.4,
  bottom: -0.36,
}

function shieldPoint(u: number, v: number, inflate = 0) {
  const xNorm = u * 2 - 1
  const theta = xNorm * SHIELD.wrap
  const nose = Math.pow(Math.max(0, 1 - Math.abs(xNorm) * 1.55), 2) * 0.2
  const yTop = SHIELD.top - Math.abs(xNorm) * 0.03
  const yBottom = SHIELD.bottom + nose
  const y = yTop + (yBottom - yTop) * v
  const radius = SHIELD.radius + inflate
  const x = Math.sin(theta) * radius
  const z = Math.cos(theta) * radius * 0.94
  const lift = (1 - xNorm * xNorm) * 0.015
  return new Vector3(x, y + lift, z)
}

export function createWrapShield(widthSeg = 72, heightSeg = 28, inflate = 0) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let iy = 0; iy <= heightSeg; iy += 1) {
    const v = iy / heightSeg
    for (let ix = 0; ix <= widthSeg; ix += 1) {
      const u = ix / widthSeg
      const point = shieldPoint(u, v, inflate)
      positions.push(point.x, point.y, point.z)
      uvs.push(u, 1 - v)
    }
  }

  for (let iy = 0; iy < heightSeg; iy += 1) {
    for (let ix = 0; ix < widthSeg; ix += 1) {
      const a = iy * (widthSeg + 1) + ix
      const b = a + widthSeg + 1
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function contourPoints(inflate: number) {
  const points: Vector3[] = []
  const widthSeg = 48
  const heightSeg = 16
  for (let ix = 0; ix <= widthSeg; ix += 1) points.push(shieldPoint(ix / widthSeg, 0, inflate))
  for (let iy = 1; iy <= heightSeg; iy += 1) points.push(shieldPoint(1, iy / heightSeg, inflate))
  for (let ix = widthSeg - 1; ix >= 0; ix -= 1) points.push(shieldPoint(ix / widthSeg, 1, inflate))
  for (let iy = heightSeg - 1; iy >= 1; iy -= 1) points.push(shieldPoint(0, iy / heightSeg, inflate))
  return points
}

export function createFrameRim() {
  const curve = new CatmullRomCurve3(contourPoints(0.028), true, 'catmullrom', 0.15)
  return new TubeGeometry(curve, 180, 0.04, 14, true)
}

export function createBrowBar() {
  const points: Vector3[] = []
  for (let ix = 0; ix <= 36; ix += 1) {
    const point = shieldPoint(ix / 36, 0.08, 0.034)
    point.y += 0.012
    points.push(point)
  }
  return new TubeGeometry(new CatmullRomCurve3(points), 64, 0.016, 10, false)
}

export function createTempleArm(side: number) {
  const hinge = shieldPoint(side < 0 ? 0.02 : 0.98, 0.32, 0.01)
  const curve = new CatmullRomCurve3([
    new Vector3(hinge.x, hinge.y, hinge.z - 0.01),
    new Vector3(side * 1.2, 0.12, 0.55),
    new Vector3(side * 1.28, 0.08, 0.08),
    new Vector3(side * 1.24, 0.02, -0.48),
    new Vector3(side * 1.12, -0.06, -1.02),
    new Vector3(side * 1.0, -0.14, -1.42),
  ])
  const segments = 64
  const radial = 14
  const frames = curve.computeFrenetFrames(segments, false)
  const positions: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= segments; i += 1) {
    const point = curve.getPointAt(i / segments)
    const normal = frames.normals[i]
    const binormal = frames.binormals[i]
    const taper = 1 - (i / segments) * 0.18
    for (let j = 0; j <= radial; j += 1) {
      const angle = (j / radial) * Math.PI * 2
      const rx = Math.cos(angle) * 0.034 * taper
      const ry = Math.sin(angle) * 0.058 * taper
      positions.push(
        point.x + normal.x * rx + binormal.x * ry,
        point.y + normal.y * rx + binormal.y * ry,
        point.z + normal.z * rx + binormal.z * ry,
      )
    }
  }

  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return { geometry, curve }
}

export function createNosePad() {
  const shape = new Shape()
  shape.absellipse(0, 0, 0.055, 0.09, 0, Math.PI * 2, false, 0)
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  })
  geometry.computeVertexNormals()
  return geometry
}

export function grilleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.fillStyle = '#0c0c0c'
  ctx.fillRect(0, 0, 128, 64)
  ctx.fillStyle = '#1c1c1c'
  for (let y = 8; y < 58; y += 8) {
    for (let x = 8; x < 122; x += 8) {
      ctx.beginPath()
      ctx.arc(x, y, 1.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return canvas
}

export function softTouchTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const image = ctx.createImageData(128, 128)
  for (let i = 0; i < image.data.length; i += 4) {
    const n = 118 + Math.floor(Math.random() * 28)
    image.data[i] = n
    image.data[i + 1] = n
    image.data[i + 2] = n
    image.data[i + 3] = 255
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

export function shieldAnchor(u: number, v: number, inflate = 0.04) {
  return shieldPoint(u, v, inflate)
}
