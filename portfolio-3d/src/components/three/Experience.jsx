import { useMemo, useRef } from 'react'
import { AdaptiveDpr, Float, PerformanceMonitor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json'
import CameraRig from './CameraRig'

function ridgeHeight(x, z, seed) {
  const drift = Math.sin(z * 0.22 + seed) * 1.1
  const peakA = Math.exp(-((x - (5 + drift)) ** 2) / 22) * 5.2
  const peakB = Math.exp(-((x - (-7 - drift * 0.55)) ** 2) / 34) * 3.8
  const peakC = Math.exp(-((x - (15 + drift * 0.8)) ** 2) / 18) * 4.5
  const texture = Math.sin(x * 0.52 + z * 0.31 + seed) * 0.22
  return -2.5 + peakA + peakB + peakC + texture
}

function createMountainGeometry(seed) {
  const columns = 88
  const rows = 30
  const positions = new Float32Array((columns + 1) * (rows + 1) * 3)
  const indices = []
  let offset = 0

  for (let row = 0; row <= rows; row += 1) {
    const z = -18 + (row / rows) * 18
    for (let column = 0; column <= columns; column += 1) {
      const x = -26 + (column / columns) * 52
      positions[offset] = x
      positions[offset + 1] = ridgeHeight(x, z, seed)
      positions[offset + 2] = z
      offset += 3
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function MountainRange({ seed, color, position, opacity = 1 }) {
  const geometry = useMemo(() => createMountainGeometry(seed), [seed])
  return (
    <mesh geometry={geometry} position={position} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.88} flatShading transparent={opacity < 1} opacity={opacity} />
    </mesh>
  )
}

function SunGlow({ mobile }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const context = canvas.getContext('2d')
    const gradient = context.createRadialGradient(128, 128, 5, 128, 128, 128)
    gradient.addColorStop(0, 'rgba(255,198,92,0.55)')
    gradient.addColorStop(0.25, 'rgba(255,122,61,0.24)')
    gradient.addColorStop(1, 'rgba(255,77,109,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(canvas)
  }, [])

  return (
    <sprite position={[0, 0, 0.2]} scale={mobile ? [13, 13, 1] : [18, 18, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  )
}

function Sun({ mobile }) {
  const sun = useRef()
  useFrame((state, delta) => {
    if (sun.current) sun.current.rotation.y += delta * 0.035
  })
  return (
    <group position={mobile ? [0.2, 4.2, -15] : [4.5, 2.7, -16]}>
      <mesh ref={sun}>
        <sphereGeometry args={[2.05, 48, 32]} />
        <meshStandardMaterial color="#ff9a54" emissive="#ff6a3b" emissiveIntensity={2.2} roughness={0.32} metalness={0.08} />
      </mesh>
      <SunGlow mobile={mobile} />
    </group>
  )
}

function HeroWordmark({ name, mobile }) {
  const mesh = useRef()
  const font = useMemo(() => new FontLoader().parse(helvetikerBold), [])
  const geometry = useMemo(() => {
    const text = new TextGeometry(name.toUpperCase(), {
      font,
      size: 1.35,
      depth: 0.16,
      curveSegments: 10,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 3,
    })
    text.computeBoundingBox()
    text.center()
    return text
  }, [font, name])

  useFrame((state, delta) => {
    if (!mesh.current) return
    mesh.current.rotation.y = THREE.MathUtils.damp(mesh.current.rotation.y, state.pointer.x * 0.09, 3, delta)
    mesh.current.rotation.x = THREE.MathUtils.damp(mesh.current.rotation.x, -state.pointer.y * 0.035, 3, delta)
  })

  return (
    <Float speed={0.32} rotationIntensity={0.018} floatIntensity={0.12}>
      <mesh
        ref={mesh}
        geometry={geometry}
        position={mobile ? [0, 3, 1.8] : [3.4, 0.55, -1.8]}
        scale={mobile ? 0.24 : 0.68}
      >
        <meshPhysicalMaterial
          color="#ffe0a2"
          emissive="#ff7a3d"
          emissiveIntensity={0.42}
          metalness={0.28}
          roughness={0.32}
          clearcoat={0.9}
        />
      </mesh>
    </Float>
  )
}

function Embers({ count }) {
  const points = useRef()
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = Math.sin(index * 127.1) * 22
      positions[index * 3 + 1] = Math.cos(index * 51.7) * 9
      positions[index * 3 + 2] = 15 - ((index * 17.13) % 80)
    }
    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return buffer
  }, [count])

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.012
  })

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#ffc65c" size={0.055} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  )
}

export default function Experience({ tier, reducedMotion, name }) {
  const { size } = useThree()
  const mobile = size.width < 768
  const repeats = tier === 'high' ? [0, -18, -36, -54, -72] : [0, -18, -36, -54]
  return (
    <>
      <AdaptiveDpr pixelated />
      <PerformanceMonitor />
      <CameraRig reducedMotion={reducedMotion} />
      <fog attach="fog" args={['#11121a', 24, 82]} />
      <ambientLight intensity={0.44} color="#ffc4a0" />
      <hemisphereLight args={['#ffb578', '#281322', 0.72]} />
      <directionalLight position={[4, 8, 2]} intensity={3.5} color="#ffb05c" />
      <pointLight position={mobile ? [0.2, 4, -12] : [4.5, 2.7, -13]} intensity={42} distance={44} color="#ff7a3d" />
      <pointLight position={[-7, 4, -8]} intensity={8} distance={35} color="#7dd3fc" />
      {repeats.map((z, index) => (
        <group key={z} position={[0, 0, z]}>
          <MountainRange seed={index * 1.7 + 0.2} color={index % 2 ? '#52283a' : '#633042'} position={[0, -1.6, -5]} />
          <MountainRange seed={index * 2.3 + 1.4} color="#321c32" position={[0, -2.4, -11]} opacity={0.94} />
          <MountainRange seed={index * 3.1 + 2.7} color="#211729" position={[0, -3, -16]} opacity={0.9} />
        </group>
      ))}
      <Sun mobile={mobile} />
      <HeroWordmark name={name} mobile={mobile} />
      <Embers count={tier === 'high' ? 1200 : 420} />
    </>
  )
}
