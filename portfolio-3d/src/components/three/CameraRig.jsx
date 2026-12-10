import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollProgress } from '../../lib/scrollProgress'

const STATION_POINTS = [
  [0, 2.1, 14],
  [1.1, 2.3, 5],
  [-1.4, 2.5, -5],
  [1.2, 2.2, -16],
  [-1, 2.1, -28],
  [1.2, 2.4, -40],
  [0, 2, -52],
].map(([x, y, z]) => new THREE.Vector3(x, y, z))

const LOOKAT_POINTS = [
  [0, 1.2, -5],
  [0, 1.1, -13],
  [0, 1.3, -23],
  [0, 1.1, -34],
  [0, 1.3, -46],
  [0, 1.1, -57],
  [0, 1.3, -67],
].map(([x, y, z]) => new THREE.Vector3(x, y, z))

export default function CameraRig({ reducedMotion }) {
  const progress = useRef(0)
  const { size } = useThree()
  const mobile = size.width < 768
  const position = useMemo(() => new THREE.Vector3(), [])
  const lookAt = useMemo(() => new THREE.Vector3(), [])
  const cameraCurve = useMemo(() => {
    const points = STATION_POINTS.map((point) => new THREE.Vector3(point.x * (mobile ? 0.5 : 1), point.y, point.z * (mobile ? 0.7 : 1)))
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  }, [mobile])
  const lookCurve = useMemo(() => {
    const points = LOOKAT_POINTS.map((point) => new THREE.Vector3(point.x * (mobile ? 0.5 : 1), point.y, point.z * (mobile ? 0.7 : 1)))
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  }, [mobile])

  useFrame((state, delta) => {
    const target = reducedMotion ? 0 : scrollProgress.current
    progress.current = THREE.MathUtils.damp(progress.current, target, 8, delta)
    cameraCurve.getPointAt(progress.current, position)
    lookCurve.getPointAt(progress.current, lookAt)

    if (!reducedMotion && !mobile) {
      position.x += state.pointer.x * 0.28
      position.y += state.pointer.y * 0.18
    }

    state.camera.position.lerp(position, 1 - Math.pow(0.001, delta))
    state.camera.lookAt(lookAt)
  })

  return null
}
