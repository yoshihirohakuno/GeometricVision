import { Canvas } from '@react-three/fiber'
import { TessellationMesh } from './TessellationMesh'
import { Particles } from './Particles'
import { PostEffects } from './PostEffects'
import { useStore } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'

export function MainScene() {
  const quality = useStore((s) => s.quality)
  const config = EFFECTS_CONFIG.quality[quality]

  return (
    <Canvas
      dpr={config.dpr}
      camera={{ position: [0, 0, 3.5], fov: 50, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        background: '#030308',
      }}
    >
      <color attach="background" args={['#030308']} />
      <TessellationMesh />
      <Particles />
      <PostEffects />
    </Canvas>
  )
}
