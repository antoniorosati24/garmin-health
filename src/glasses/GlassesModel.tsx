import { useGLTF } from '@react-three/drei'
import { useLayoutEffect, useMemo } from 'react'
import {
  CanvasTexture,
  Color,
  DoubleSide,
  Mesh,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  type Group,
  type Object3D,
} from 'three'

const MODEL_URL = `${import.meta.env.BASE_URL}models/sport-shield.glb`
useGLTF.setDecoderPath(`${import.meta.env.BASE_URL}draco/`)

type ModelProps = {
  exploded: number
  stack: number
  tint: number
  hud: boolean
  compact: boolean
}

function lensMaterial(tint: number, glow: boolean, compact: boolean) {
  const dark = tint > 0.45
  return new MeshPhysicalMaterial({
    color: new Color(dark ? '#3a2a1c' : '#163a86'),
    roughness: 0.028,
    metalness: 0.98,
    transmission: compact ? 0 : dark ? 0.02 : 0.06,
    thickness: 0.18,
    ior: 1.52,
    clearcoat: 1,
    clearcoatRoughness: 0.018,
    iridescence: 1,
    iridescenceIOR: 1.42,
    iridescenceThicknessRange: [180, 520],
    attenuationColor: new Color(dark ? '#c9844a' : '#7a58ff'),
    attenuationDistance: 0.38,
    transparent: !compact,
    opacity: 1,
    envMapIntensity: 2.45,
    emissive: new Color(dark ? '#3a2418' : glow ? '#1a4aa8' : '#143a86'),
    emissiveIntensity: dark ? 0.14 : glow ? 0.22 : 0.12,
    side: DoubleSide,
  })
}

function paint(root: Object3D, tint: number, hud: boolean, compact: boolean) {
  const frame = new MeshPhysicalMaterial({
    color: '#101114',
    roughness: 0.5,
    metalness: 0.08,
    clearcoat: 0.2,
    clearcoatRoughness: 0.42,
    sheen: 0.18,
    sheenColor: new Color('#2a2c33'),
    sheenRoughness: 0.7,
    envMapIntensity: 0.82,
  })
  const rubber = new MeshPhysicalMaterial({
    color: '#101012',
    roughness: 0.9,
    metalness: 0,
    sheen: 0.2,
    sheenColor: new Color('#2a2a2e'),
  })
  const metal = new MeshPhysicalMaterial({
    color: '#6d737a',
    metalness: 1,
    roughness: 0.28,
    clearcoat: 0.2,
    envMapIntensity: 1.1,
  })
  const glass = new MeshPhysicalMaterial({
    color: '#04060a',
    roughness: 0.05,
    metalness: 0.4,
    clearcoat: 1,
    transmission: compact ? 0 : 0.15,
    thickness: 0.12,
  })
  const sensor = new MeshPhysicalMaterial({
    color: '#071018',
    roughness: 0.08,
    metalness: 0.35,
    clearcoat: 0.9,
  })
  const led = new MeshPhysicalMaterial({
    color: '#3ddc84',
    emissive: '#3ddc84',
    emissiveIntensity: 1.8,
    roughness: 0.28,
  })
  const contact = new MeshPhysicalMaterial({
    color: '#d4b06a',
    metalness: 1,
    roughness: 0.18,
  })
  const lens = lensMaterial(tint, hud, compact)

  root.traverse((node) => {
    if (!(node instanceof Mesh)) return
    const name = node.name
    if (name === 'Shield') node.material = lens
    else if (name.startsWith('Pad') || name.startsWith('Grip') || name.startsWith('Speaker') || name.startsWith('Vent')) node.material = rubber
    else if (name.startsWith('Hinge')) node.material = metal
    else if (name === 'CameraGlass') node.material = glass
    else if (name.startsWith('Sensor')) node.material = sensor
    else if (name === 'PrivacyLed') node.material = led
    else if (name.startsWith('Contact')) node.material = contact
    else node.material = frame
    node.castShadow = false
    node.receiveShadow = false
  })
}

function find(root: Object3D, name: string) {
  return root.getObjectByName(name)
}

function hudTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'rgba(4, 16, 28, 0.55)'
    ctx.strokeStyle = 'rgba(126, 210, 255, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(16, 28, 480, 104, 28)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#d7f6ff'
    ctx.font = '700 42px Roboto, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('HR 147', 110, 96)
    ctx.fillText('5:42', 256, 96)
    ctx.fillText('BB 63', 400, 96)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export function GlassesModel({ exploded, stack, tint, hud, compact, onReady }: ModelProps & { onReady?: () => void }) {
  const gltf = useGLTF(MODEL_URL, true)
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const hudMap = useMemo(() => hudTexture(), [])

  useLayoutEffect(() => {
    paint(scene, tint, hud, compact)
    onReady?.()
  }, [compact, hud, onReady, scene, tint])

  useLayoutEffect(() => {
    const shield = find(scene, 'Shield')
    const frame = find(scene, 'Frame')
    const left = find(scene, 'TempleL')
    const right = find(scene, 'TempleR')
    const camera = find(scene, 'Camera')
    const glass = find(scene, 'CameraGlass')
    const led = find(scene, 'PrivacyLed')
    if (shield) shield.position.z = exploded * 0.07
    if (frame) frame.position.z = exploded * 0.016
    if (left) left.position.x = -exploded * 0.058
    if (right) right.position.x = exploded * 0.058
    if (camera) camera.position.y = exploded * 0.016
    if (glass) glass.position.y = exploded * 0.016
    if (led) led.position.y = exploded * 0.016
    if (shield) shield.visible = stack < 0.08
    const ledMesh = find(scene, 'PrivacyLed')
    const camMesh = find(scene, 'Camera')
    const glassMesh = find(scene, 'CameraGlass')
    if (ledMesh) ledMesh.scale.setScalar(1.25)
    if (camMesh) camMesh.scale.setScalar(1.12)
    if (glassMesh) glassMesh.scale.setScalar(1.12)
  }, [exploded, scene, stack])

  const shield = scene.getObjectByName('Shield')
  const layers = useMemo(
    () => [
      { id: 'solar', color: '#c9a24a', shift: 0.03 },
      { id: 'photo', color: '#6d7f98', shift: 0.015 },
      { id: 'hud', color: '#3d7eb8', shift: 0 },
      { id: 'fog', color: '#8ebfd4', shift: -0.015 },
      { id: 'impact', color: '#1c3d66', shift: -0.03 },
    ],
    [],
  )

  return (
    <group>
      <primitive object={scene} />
      {hud && stack < 0.08 ? (
        <mesh position={[0.012, 0.002, 0.092]} rotation={[0, 0.08, 0]}>
          <planeGeometry args={[0.056, 0.017]} />
          <meshBasicMaterial map={hudMap} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      {stack >= 0.08 && shield instanceof Mesh
        ? layers.map((layer) => (
            <mesh key={layer.id} geometry={shield.geometry} position={[0, 0, layer.shift * stack]}>
              <meshPhysicalMaterial
                color={layer.color}
                transparent
                opacity={0.55}
                roughness={0.06}
                metalness={0.55}
                iridescence={layer.id === 'hud' || layer.id === 'solar' ? 0.8 : 0.25}
                clearcoat={0.9}
                side={DoubleSide}
                envMapIntensity={1.4}
              />
            </mesh>
          ))
        : null}
    </group>
  )
}

useGLTF.preload(MODEL_URL, true)

export type GlassesGroup = Group
