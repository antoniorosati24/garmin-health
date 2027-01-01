import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { useMemo, useRef, type RefObject } from 'react'
import { ACESFilmicToneMapping, MathUtils, Vector3, type Group } from 'three'
import { GlassesModel } from './GlassesModel'
import type { StoryCallout, StoryView } from './story'

export type ProjectedCallout = StoryCallout & { x: number; y: number; visible: boolean }
export type ProjectedHotspot = { id: string; x: number; y: number; visible: boolean }

const hotspots: { id: string; position: [number, number, number] }[] = [
  { id: 'hud', position: [0.012, 0.016, 0.092] },
  { id: 'camera', position: [0.0248, 0.0242, 0.0876] },
  { id: 'sensors', position: [-0.093, 0.0156, 0.0042] },
  { id: 'voice', position: [0.0949, 0.0136, -0.0201] },
  { id: 'battery', position: [0.0859, -0.0071, -0.1003] },
  { id: 'privacy', position: [-0.0248, 0.0244, 0.0876] },
]

function CameraRig({ view, explore, compact }: { view: StoryView; explore: boolean; compact: boolean }) {
  const { camera } = useThree()
  const target = useMemo(() => new Vector3(), [])
  const look = useMemo(() => new Vector3(), [])
  useFrame((_, delta) => {
    if (explore) return
    const close = view.id === 'lens' || view.id === 'tint' || view.id === 'side'
    const pull = compact && !close ? 1.22 : compact ? 1.08 : 1
    target.set(view.cam[0] * pull, view.cam[1] * pull, view.cam[2] * pull)
    look.set(...view.look)
    const t = 1 - Math.exp(-delta * 8.4)
    camera.position.lerp(target, t)
    camera.lookAt(look)
  })
  return null
}

function CalloutProjector({
  callouts,
  group,
  onProject,
}: {
  callouts: StoryCallout[]
  group: RefObject<Group | null>
  onProject: (items: ProjectedCallout[]) => void
}) {
  const { camera, size } = useThree()
  const point = useMemo(() => new Vector3(), [])
  const last = useRef('')

  useFrame(() => {
    if (!group.current) return
    const next = callouts.map((callout) => {
      point.set(...callout.anchor)
      group.current?.localToWorld(point)
      point.project(camera)
      const x = (point.x * 0.5 + 0.5) * size.width
      const y = (-point.y * 0.5 + 0.5) * size.height
      const visible = point.z < 1 && x > 8 && x < size.width - 8 && y > 8 && y < size.height - 8
      return { ...callout, x, y, visible }
    })
    const stamp = next.map((item) => `${item.label}:${item.x.toFixed(1)}:${item.y.toFixed(1)}:${item.visible}`).join('|')
    if (stamp !== last.current) {
      last.current = stamp
      onProject(next)
    }
  })
  return null
}

function HotspotProjector({
  group,
  onProject,
}: {
  group: RefObject<Group | null>
  onProject: (items: ProjectedHotspot[]) => void
}) {
  const { camera, size } = useThree()
  const point = useMemo(() => new Vector3(), [])
  const last = useRef('')

  useFrame(() => {
    if (!group.current) return
    const next = hotspots.map((spot) => {
      point.set(...spot.position)
      group.current?.localToWorld(point)
      point.project(camera)
      const x = (point.x * 0.5 + 0.5) * size.width
      const y = (-point.y * 0.5 + 0.5) * size.height
      const visible = point.z < 1 && x > 10 && x < size.width - 10 && y > 10 && y < size.height - 10
      return { id: spot.id, x, y, visible }
    })
    const stamp = next.map((item) => `${item.id}:${item.x.toFixed(1)}:${item.y.toFixed(1)}:${item.visible}`).join('|')
    if (stamp !== last.current) {
      last.current = stamp
      onProject(next)
    }
  })
  return null
}

function Rig({
  view,
  explore,
  autoRotate,
  selectedHud,
  scale,
  compact,
  groupRef,
  onReady,
}: {
  view: StoryView
  explore: boolean
  autoRotate: boolean
  selectedHud: boolean
  scale: number
  compact: boolean
  groupRef: RefObject<Group | null>
  onReady?: () => void
}) {
  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    if (explore && autoRotate) group.rotation.y += delta * 0.28
    if (!explore) {
      const turn = 1 - Math.exp(-delta * 7)
      group.rotation.x = MathUtils.lerp(group.rotation.x, view.rot[0], turn)
      group.rotation.y = MathUtils.lerp(group.rotation.y, view.rot[1], turn)
      group.rotation.z = MathUtils.lerp(group.rotation.z, view.rot[2], turn)
    }
  })

  return (
    <group ref={groupRef} position={[0, -0.02, 0]} scale={scale}>
      <GlassesModel
        exploded={explore ? 0 : view.exploded}
        stack={explore ? 0 : view.stack}
        tint={view.tint}
        hud={explore ? selectedHud : view.hud}
        compact={compact}
        onReady={onReady}
      />
    </group>
  )
}

function Studio({ compact }: { compact: boolean }) {
  return (
    <>
      <color attach="background" args={['#07090e']} />
      <ambientLight intensity={0.34} />
      <directionalLight position={[2.4, 3.2, 2.6]} intensity={1.55} />
      <directionalLight position={[-3.2, 1.2, 1.4]} intensity={0.62} color="#9eb6ff" />
      <directionalLight position={[0.2, 1.6, -2.6]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-1.1, -0.2, 2.4]} intensity={0.42} color="#7a68ff" />
      <Environment resolution={compact ? 128 : 256} environmentIntensity={1.05}>
        <Lightformer intensity={2.2} position={[0, 2.1, 3.6]} scale={[10, 1.6, 1]} color="#f4f8ff" />
        <Lightformer intensity={1.35} position={[0.1, 3.2, 1.4]} scale={[7, 1.4, 1]} color="#ffffff" />
        <Lightformer intensity={1.05} position={[-3.4, 0.15, 1.8]} scale={[1.3, 3.6, 1]} color="#8d78ff" />
        <Lightformer intensity={1.1} position={[3.5, 0.2, 1.6]} scale={[1.2, 3.4, 1]} color="#d5ecff" />
        <Lightformer intensity={0.55} position={[0, -1.9, 1.6]} scale={[8, 0.8, 1]} color="#6f86b8" />
      </Environment>
    </>
  )
}

export default function GlassesCanvas({
  view,
  explore,
  autoRotate,
  selected,
  compact,
  active,
  onProject,
  onHotspots,
  onReady,
}: {
  view: StoryView
  explore: boolean
  autoRotate: boolean
  selected: string
  compact: boolean
  active: boolean
  onProject: (items: ProjectedCallout[]) => void
  onHotspots?: (items: ProjectedHotspot[]) => void
  onReady?: () => void
}) {
  const groupRef = useRef<Group>(null)
  const scale = explore ? (compact ? 14.2 : 15.4) : compact ? 16.8 : 16.2

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={compact ? [1, 1.5] : [1, 1.6]}
      style={{ pointerEvents: explore ? 'auto' : 'none', touchAction: explore ? 'none' : 'pan-y' }}
      camera={{ position: view.cam, fov: compact ? 38 : 34, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.04
        gl.transmissionResolutionScale = compact ? 0.35 : 0.7
      }}
    >
      <Studio compact={compact} />
      <CameraRig view={view} explore={explore} compact={compact} />
      <Rig
        view={view}
        explore={explore}
        autoRotate={autoRotate}
        selectedHud={selected === 'hud'}
        scale={scale}
        compact={compact}
        groupRef={groupRef}
        onReady={onReady}
      />
      {!explore ? <CalloutProjector callouts={view.callouts} group={groupRef} onProject={onProject} /> : null}
      {explore && onHotspots ? <HotspotProjector group={groupRef} onProject={onHotspots} /> : null}
      {compact ? null : <ContactShadows position={[0, -0.72, 0]} opacity={0.45} scale={9} blur={2.6} far={2.4} />}
      {explore ? <OrbitControls enablePan={false} minDistance={2.2} maxDistance={5.4} target={[0, 0, 0.2]} /> : null}
    </Canvas>
  )
}
