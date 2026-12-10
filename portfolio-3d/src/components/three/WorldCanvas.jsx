import { Component, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Experience from './Experience'

class CanvasErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function getDeviceTier() {
  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 4
  const saveData = navigator.connection?.saveData === true
  if (saveData || (cores <= 2 && memory <= 2)) return 'low'
  if (cores >= 8 && memory >= 8 && window.innerWidth >= 1024) return 'high'
  return 'medium'
}

export default function WorldCanvas({ name }) {
  const tier = useMemo(getDeviceTier, [])
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (tier === 'low') return null

  return (
    <CanvasErrorBoundary>
      <div className="world-canvas" aria-hidden="true">
        <Canvas
          dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
          frameloop={reducedMotion ? 'demand' : 'always'}
          gl={{ antialias: tier === 'high', alpha: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 2.1, 14], fov: 40, near: 0.1, far: 120 }}
        >
          <Experience tier={tier} reducedMotion={reducedMotion} name={name} />
          {tier === 'high' && !reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom intensity={0.65} luminanceThreshold={0.58} mipmapBlur />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  )
}
