import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'
import { hexToRgbNormalized } from '../lib/math'
import vertexShader from '../shaders/particle.vert?raw'
import fragmentShader from '../shaders/particle.frag?raw'

export function Particles() {
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const quality = useStore((s) => s.quality)
  const config = EFFECTS_CONFIG.quality[quality]
  const count = config.particles

  const { positions, sizes, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const sz = new Float32Array(count)
    const sp = new Float32Array(count)
    const ph = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      // Distribute in a wide sphere behind the 3D object
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 2.0 + Math.random() * EFFECTS_CONFIG.particles.spread

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi) - 2

      sz[i] = 0.2 + Math.random() * 0.6
      sp[i] = 0.03 + Math.random() * 0.12
      ph[i] = Math.random() * Math.PI * 2
    }

    return { positions: pos, sizes: sz, speeds: sp, phases: ph }
  }, [count])

  const [pr, pg, pb] = hexToRgbNormalized(EFFECTS_CONFIG.particles.color)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uParticleSize: { value: EFFECTS_CONFIG.particles.size },
      uParticleColor: { value: new THREE.Vector3(pr, pg, pb) },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    [pr, pg, pb]
  )

  useFrame(({ clock }) => {
    if (!materialRef.current) return
    const u = materialRef.current.uniforms
    u.uTime.value = clock.getElapsedTime()

    const { smoothMouseX, smoothMouseY } = useStore.getState()
    u.uMouse.value.set(smoothMouseX, smoothMouseY)

    // Update palette color
    const paletteIdx = useStore.getState().currentPaletteIndex
    const palette = EFFECTS_CONFIG.colorPalettes[paletteIdx]
    const [cr, cg, cb] = hexToRgbNormalized(palette.colors[0])
    u.uParticleColor.value.set(cr, cg, cb)
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSpeed"
          count={count}
          array={speeds}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          count={count}
          array={phases}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
