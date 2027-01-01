import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, OrbitControls } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { glassesFeatures } from '../data'
import type { StoryView } from './story'

const hotspots: { id: string; position: [number, number, number] }[] = [
  { id: 'hud', position: [0, 0.05, 0.72] },
  { id: 'camera', position: [0.42, 0.12, 0.55] },
  { id: 'sensors', position: [-0.95, 0.08, -0.15] },
  { id: 'voice', position: [0.95, -0.02, -0.2] },
  { id: 'battery', position: [1.15, 0.02, -0.85] },
  { id: 'privacy', position: [-0.42, 0.16, 0.58] },
]

function LensMaterial({ tint, glow }: { tint: number; glow: boolean }) {
  return (
    <meshPhysicalMaterial
      color={glow ? '#9be7ff' : '#7fb7d4'}
      transparent
      opacity={0.22 + tint * 0.45}
      roughness={0.04}
      metalness={0.15}
      transmission={Math.max(0.15, 0.82 - tint * 0.55)}
      thickness={0.45}
      iridescence={1}
      iridescenceIOR={1.4}
      iridescenceThicknessRange={[120, 480]}
      emissive="#1aa3e0"
      emissiveIntensity={glow ? 0.35 : 0.08}
    />
  )
}

function LensStack({ amount }: { amount: number }) {
  const layers = [
    { z: 0.18, color: '#f0c14a', label: 'solar' },
    { z: 0.08, color: '#5b6b78', label: 'photo' },
    { z: -0.02, color: '#4db3e6', label: 'hud' },
    { z: -0.12, color: '#d7f3ff', label: 'fog' },
    { z: -0.22, color: '#9ad0ea', label: 'impact' },
  ]
  if (amount < 0.05) return null
  return (
    <group position={[0, 0.02, 0.55]}>
      {layers.map((layer, index) => (
        <mesh key={layer.label} position={[(index - 2) * amount * 0.28, 0.02, layer.z * amount * 0.4]} rotation={[0.1, -0.35, 0]}>
          <circleGeometry args={[0.34, 40]} />
          <meshPhysicalMaterial
            color={layer.color}
            transparent
            opacity={0.55}
            roughness={0.08}
            metalness={0.2}
            iridescence={layer.label === 'hud' ? 1 : 0.3}
            side={2}
            emissive={layer.color}
            emissiveIntensity={layer.label === 'hud' ? 0.4 : 0.05}
          />
        </mesh>
      ))}
      <mesh visible={false}>
        <boxGeometry />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}

function Frame({ exploded, stack, tint, hud }: { exploded: number; stack: number; tint: number; hud: boolean }) {
  const lensZ = 0.42 - exploded * 0.28
  return (
    <group>
      <mesh position={[0, 0.02 + exploded * 0.15, 0.15]} rotation={[0.15, 0, 0]}>
        <torusGeometry args={[0.78, 0.045, 16, 64, Math.PI]} />
        <meshStandardMaterial color="#1b1f24" metalness={0.7} roughness={0.28} />
      </mesh>
      {stack < 0.05 ? (
        <>
          <mesh position={[-0.38, 0.02, lensZ]} rotation={[0.2, 0.15, 0]}>
            <sphereGeometry args={[0.34, 32, 24, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
            <LensMaterial tint={tint} glow={hud} />
          </mesh>
          <mesh position={[0.38, 0.02, lensZ]} rotation={[0.2, -0.15, 0]}>
            <sphereGeometry args={[0.34, 32, 24, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
            <LensMaterial tint={tint} glow={hud} />
          </mesh>
        </>
      ) : (
        <LensStack amount={stack} />
      )}
      {null}
      <mesh position={[0, 0.08 + exploded * 0.2, 0.62]}>
        <boxGeometry args={[0.16, 0.05, 0.08]} />
        <meshStandardMaterial color="#0d1116" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.46, 0.12, 0.52 + exploded * 0.25]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color="#111" emissive="#007cc3" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-0.46, 0.14, 0.5]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#3ddc84" emissive="#3ddc84" emissiveIntensity={0.8} />
      </mesh>
      <Temple side={-1} exploded={exploded} />
      <Temple side={1} exploded={exploded} />
    </group>
  )
}

function Temple({ side, exploded }: { side: number; exploded: number }) {
  const x = side * (0.82 + exploded * 0.45)
  return (
    <group position={[x, 0.02, -0.15 - exploded * 0.2]} rotation={[0, side * 0.18, 0]}>
      <mesh position={[0, 0, -0.35]}>
        <boxGeometry args={[0.08, 0.07, 1.05]} />
        <meshStandardMaterial color="#15191e" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[side * 0.02, 0.01, -0.05]}>
        <boxGeometry args={[0.05, 0.04, 0.16]} />
        <meshStandardMaterial color="#007cc3" emissive="#007cc3" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, -0.01, -0.55]}>
        <boxGeometry args={[0.09, 0.05, 0.18]} />
        <meshStandardMaterial color="#2a3138" />
      </mesh>
      <mesh position={[side * 0.05, 0, -0.82 - exploded * 0.15]}>
        <boxGeometry args={[0.07, 0.08, 0.22]} />
        <meshStandardMaterial color="#0f1418" metalness={0.4} roughness={0.4} />
      </mesh>
      {side > 0 ? (
        <mesh position={[0.06, 0.05, -0.2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
          <meshStandardMaterial color="#d9dee3" />
        </mesh>
      ) : null}
    </group>
  )
}

function CameraRig({ view, explore }: { view: StoryView; explore: boolean }) {
  const { camera } = useThree()
  const target = useMemo(() => new Vector3(), [])
  useFrame(() => {
    if (explore) return
    target.set(...view.cam)
    camera.position.lerp(target, 0.06)
    camera.lookAt(0, 0, 0.1)
  })
  return null
}

function Rig({
  view,
  explore,
  autoRotate,
  selected,
  onSelect,
}: {
  view: StoryView
  explore: boolean
  autoRotate: boolean
  selected: string
  onSelect: (id: string) => void
}) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (!ref.current) return
    if (explore && autoRotate) ref.current.rotation.y += delta * 0.35
    if (!explore) {
      ref.current.rotation.x = MathUtils.lerp(ref.current.rotation.x, view.rot[0], 0.06)
      ref.current.rotation.y = MathUtils.lerp(ref.current.rotation.y, view.rot[1], 0.06)
      ref.current.rotation.z = MathUtils.lerp(ref.current.rotation.z, view.rot[2], 0.06)
    }
  })

  return (
    <group ref={ref} position={[0, -0.05, 0]}>
      <Frame exploded={explore ? 0 : view.exploded} stack={explore ? 0 : view.stack} tint={view.tint} hud={explore ? false : view.hud} />
      {explore
        ? hotspots.map((spot) => (
            <Html key={spot.id} position={spot.position} center distanceFactor={6}>
              <button
                type="button"
                className={`hotspot ${selected === spot.id ? 'on' : ''}`}
                onClick={() => onSelect(spot.id)}
                aria-label={glassesFeatures.find((item) => item.id === spot.id)?.title ?? spot.id}
              />
            </Html>
          ))
        : null}
    </group>
  )
}

export default function GlassesCanvas({
  view,
  explore,
  autoRotate,
  selected,
  onSelect,
}: {
  view: StoryView
  explore: boolean
  autoRotate: boolean
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: view.cam, fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#05070a']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 2]} intensity={1.45} />
      <directionalLight position={[-3, 1, -2]} intensity={0.5} color="#7ec8ef" />
      <CameraRig view={view} explore={explore} />
      <Rig view={view} explore={explore} autoRotate={autoRotate} selected={selected} onSelect={onSelect} />
      <ContactShadows position={[0, -0.85, 0]} opacity={0.4} scale={8} blur={2.4} />
      {explore ? <OrbitControls enablePan={false} minDistance={2.1} maxDistance={5} /> : null}
    </Canvas>
  )
}
