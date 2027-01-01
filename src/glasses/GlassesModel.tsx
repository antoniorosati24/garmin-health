import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Group } from 'three'
import {
  createBrowBar,
  createFrameRim,
  createNosePad,
  createTempleArm,
  createWrapShield,
  grilleTexture,
  shieldAnchor,
  softTouchTexture,
} from './geometry'

type ModelProps = {
  exploded: number
  stack: number
  tint: number
  hud: boolean
}

function useCanvasTexture(factory: () => HTMLCanvasElement, repeat = 1) {
  const texture = useMemo(() => {
    const map = new CanvasTexture(factory())
    map.wrapS = RepeatWrapping
    map.wrapT = RepeatWrapping
    map.repeat.set(repeat, repeat)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    return map
  }, [factory, repeat])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function FrameMaterial({ map }: { map: CanvasTexture }) {
  return (
    <meshPhysicalMaterial
      color="#101010"
      roughness={0.72}
      metalness={0.02}
      clearcoat={0.12}
      clearcoatRoughness={0.7}
      sheen={0.35}
      sheenColor="#242424"
      sheenRoughness={0.85}
      roughnessMap={map}
      envMapIntensity={0.35}
    />
  )
}

function MetalMaterial() {
  return <meshPhysicalMaterial color="#c5ccd3" metalness={1} roughness={0.22} clearcoat={0.4} envMapIntensity={1.2} />
}

function LensMaterial({ tint, glow }: { tint: number; glow: boolean }) {
  return (
    <meshPhysicalMaterial
      color={tint > 0.45 ? '#5a3a16' : '#49d7f2'}
      roughness={0.06}
      metalness={0.18}
      transmission={Math.max(0.06, 0.42 - tint * 0.34)}
      thickness={0.8}
      ior={1.45}
      clearcoat={1}
      clearcoatRoughness={0.05}
      iridescence={1}
      iridescenceIOR={1.3}
      iridescenceThicknessRange={[160, 700]}
      attenuationColor={tint > 0.45 ? '#e0a24a' : '#7af0ff'}
      attenuationDistance={1.2}
      transparent
      opacity={0.88}
      envMapIntensity={1.6}
      emissive={tint > 0.45 ? '#3a2710' : glow ? '#4ad4ff' : '#1aa0c4'}
      emissiveIntensity={tint > 0.45 ? 0.08 : glow ? 0.55 : 0.32}
      specularIntensity={1}
      side={2}
    />
  )
}

function Temple({ side, exploded, frameMap }: { side: number; exploded: number; frameMap: CanvasTexture }) {
  const arm = useMemo(() => createTempleArm(side), [side])
  const grille = useCanvasTexture(grilleTexture)
  useEffect(() => () => arm.geometry.dispose(), [arm])

  const speaker = arm.curve.getPointAt(0.48)
  const sensor = arm.curve.getPointAt(0.3)
  const battery = arm.curve.getPointAt(0.74)
  const tip = arm.curve.getPointAt(0.97)
  const hinge = arm.curve.getPointAt(0.03)

  return (
    <group position={[side * exploded * 0.55, exploded * 0.04, -exploded * 0.35]}>
      <mesh geometry={arm.geometry} castShadow>
        <FrameMaterial map={frameMap} />
      </mesh>
      <mesh position={[hinge.x, hinge.y, hinge.z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.028, 0.028, 0.07, 20]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[speaker.x + side * 0.05, speaker.y, speaker.z]} rotation={[0, side * 1.15, 0]}>
        <planeGeometry args={[0.22, 0.07]} />
        <meshPhysicalMaterial map={grille} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[sensor.x - side * 0.01, sensor.y, sensor.z]} rotation={[0, side * 1.2, 0]}>
        <boxGeometry args={[0.09, 0.045, 0.012]} />
        <meshPhysicalMaterial color="#0b1c24" roughness={0.12} metalness={0.2} transmission={0.35} thickness={0.2} />
      </mesh>
      <mesh position={[battery.x, battery.y, battery.z]}>
        <sphereGeometry args={[0.034, 16, 16]} />
        <meshPhysicalMaterial color="#1a1a1a" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[tip.x, tip.y - 0.01, tip.z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.01, 16]} />
        <meshPhysicalMaterial color="#d4b06a" metalness={1} roughness={0.18} />
      </mesh>
      <mesh position={[tip.x, tip.y + 0.025, tip.z + 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.01, 16]} />
        <meshPhysicalMaterial color="#d4b06a" metalness={1} roughness={0.18} />
      </mesh>
      {side > 0 ? (
        <mesh position={[speaker.x + 0.02, speaker.y + 0.07, speaker.z]}>
          <cylinderGeometry args={[0.018, 0.018, 0.016, 18]} />
          <MetalMaterial />
        </mesh>
      ) : null}
    </group>
  )
}

function LensStack({ amount, tint }: { amount: number; tint: number }) {
  const layers = useMemo(
    () => [
      { id: 'solar', inflate: 0.05, color: '#e0b84a', shift: 0.28 },
      { id: 'photo', inflate: 0.03, color: '#6d6254', shift: 0.14 },
      { id: 'hud', inflate: 0.012, color: '#4db3e6', shift: 0 },
      { id: 'fog', inflate: -0.006, color: '#d7f3ff', shift: -0.14 },
      { id: 'impact', inflate: -0.02, color: '#8ec8e4', shift: -0.28 },
    ],
    [],
  )
  const geometries = useMemo(() => layers.map((layer) => createWrapShield(56, 22, layer.inflate)), [layers])
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])

  return (
    <group>
      {layers.map((layer, index) => (
        <mesh key={layer.id} geometry={geometries[index]} position={[0, 0, layer.shift * amount * 2.4]}>
          <meshPhysicalMaterial
            color={layer.color}
            transparent
            opacity={0.42}
            roughness={0.08}
            metalness={0.08}
            transmission={layer.id === 'hud' ? 0.35 : 0.55}
            thickness={0.3}
            iridescence={layer.id === 'hud' || layer.id === 'solar' ? 1 : 0.25}
            clearcoat={0.8}
            side={2}
            emissive={layer.color}
            emissiveIntensity={layer.id === 'hud' ? 0.28 : 0.04}
            attenuationDistance={0.8 - tint * 0.2}
          />
        </mesh>
      ))}
    </group>
  )
}

export function GlassesModel({ exploded, stack, tint, hud }: ModelProps) {
  const shield = useMemo(() => createWrapShield(), [])
  const rim = useMemo(() => createFrameRim(), [])
  const brow = useMemo(() => createBrowBar(), [])
  const pad = useMemo(() => createNosePad(), [])
  const frameMap = useCanvasTexture(softTouchTexture, 3)
  const cameraSpot = shieldAnchor(0.62, 0.18, 0.05)
  const ledSpot = shieldAnchor(0.38, 0.16, 0.05)

  useEffect(
    () => () => {
      shield.dispose()
      rim.dispose()
      brow.dispose()
      pad.dispose()
    },
    [brow, pad, rim, shield],
  )

  return (
    <group>
      <mesh geometry={rim} position={[0, exploded * 0.08, 0]}>
        <FrameMaterial map={frameMap} />
      </mesh>
      <mesh geometry={brow}>
        <FrameMaterial map={frameMap} />
      </mesh>
      {stack < 0.08 ? (
        <mesh geometry={shield} position={[0, 0, exploded * 0.42]}>
          <LensMaterial tint={tint} glow={hud} />
        </mesh>
      ) : (
        <LensStack amount={stack} tint={tint} />
      )}
      {hud && stack < 0.08 ? (
        <mesh geometry={shield} position={[0, 0, 0.012 + exploded * 0.42]} scale={0.985}>
          <meshPhysicalMaterial
            color="#7fe7ff"
            transparent
            opacity={0.16}
            roughness={0.2}
            transmission={0.4}
            emissive="#4db3e6"
            emissiveIntensity={0.55}
            depthWrite={false}
            side={2}
          />
        </mesh>
      ) : null}

      <mesh geometry={pad} position={[-0.1, -0.28, 0.78]} rotation={[0.8, 0.25, 0.15]}>
        <meshPhysicalMaterial color="#2a2a2a" roughness={0.7} metalness={0} sheen={0.3} />
      </mesh>
      <mesh geometry={pad} position={[0.1, -0.28, 0.78]} rotation={[0.8, -0.25, -0.15]}>
        <meshPhysicalMaterial color="#2a2a2a" roughness={0.7} metalness={0} sheen={0.3} />
      </mesh>

      <group position={[cameraSpot.x, cameraSpot.y + exploded * 0.28, cameraSpot.z + exploded * 0.2]}>
        <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
          <cylinderGeometry args={[0.038, 0.042, 0.03, 24]} />
          <MetalMaterial />
        </mesh>
        <mesh position={[0.01, 0, 0.02]}>
          <sphereGeometry args={[0.024, 24, 24]} />
          <meshPhysicalMaterial color="#05080c" roughness={0.05} metalness={0.2} transmission={0.2} thickness={0.2} clearcoat={1} />
        </mesh>
      </group>
      <mesh position={[ledSpot.x, ledSpot.y, ledSpot.z]}>
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshPhysicalMaterial color="#3ddc84" emissive="#3ddc84" emissiveIntensity={1.1} roughness={0.3} />
      </mesh>

      <Temple side={-1} exploded={exploded} frameMap={frameMap} />
      <Temple side={1} exploded={exploded} frameMap={frameMap} />
    </group>
  )
}

export type GlassesGroup = Group
