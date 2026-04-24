import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'
import { hexToRgbNormalized } from '../lib/math'
import vertexShader from '../shaders/tessellation.vert?raw'
import fragmentShader from '../shaders/tessellation.frag?raw'

export function TessellationMesh() {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  // Smooth rotation state
  const rotState = useRef({
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    velocityX: 0,
    velocityY: 0,
  })

  const gridSize = useStore((s) => s.gridSize)
  const currentPaletteIndex = useStore((s) => s.currentPaletteIndex)
  const pattern = useStore((s) => s.pattern)

  const palette = EFFECTS_CONFIG.colorPalettes[currentPaletteIndex]
  const paletteColors = useMemo(() => {
    return palette.colors.map((c) => {
      const [r, g, b] = hexToRgbNormalized(c)
      return new THREE.Vector3(r, g, b)
    })
  }, [palette])

  const patternIndex = useMemo(() => {
    const map: Record<string, number> = { grid: 0, hexagon: 1, triangle: 2 }
    return map[pattern] ?? 1
  }, [pattern])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGridSize: { value: EFFECTS_CONFIG.tessellation.gridSize },
      uPaletteColors: {
        value: [
          new THREE.Vector3(0.55, 0.36, 0.96),
          new THREE.Vector3(0.65, 0.55, 0.98),
          new THREE.Vector3(0.77, 0.71, 0.99),
          new THREE.Vector3(0.49, 0.23, 0.93),
        ],
      },
      uEdgeBrightness: { value: EFFECTS_CONFIG.tessellation.edgeBrightness },
      uPattern: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uNoiseScale: { value: 1.8 },
      uNoiseStrength: { value: 0.25 },
      uMouseInfluence: { value: 0.15 },
      uStretch: { value: 0 },
      uStretchDir: { value: new THREE.Vector3(1, 0, 0) },
    }),
    []
  )

  useFrame(({ clock }) => {
    if (!materialRef.current) return
    const u = materialRef.current.uniforms
    const t = clock.getElapsedTime()

    u.uTime.value = t
    u.uGridSize.value = gridSize

    // Update palette
    for (let i = 0; i < 4; i++) {
      u.uPaletteColors.value[i].copy(paletteColors[i])
    }

    u.uPattern.value = patternIndex

    // --- Rotation driven by hand/mouse ---
    const state = useStore.getState()
    const rs = rotState.current

    // Determine input source
    const hasHands = state.leftHand !== null || state.rightHand !== null

    if (hasHands) {
      // Hand mode: compute hand center from landmarks array
      // Use wrist (0) and middle finger MCP (9) to get hand center
      let hx = 0, hy = 0, count = 0
      if (state.leftHand && state.leftHand.length > 9) {
        const cx = (state.leftHand[0].x + state.leftHand[9].x) * 0.5
        const cy = (state.leftHand[0].y + state.leftHand[9].y) * 0.5
        // MediaPipe: x is 0-1 (mirrored), y is 0-1 (top-down)
        // Convert to -1..1 range, mirror X
        hx += (1.0 - cx) * 2.0 - 1.0
        hy += -(cy * 2.0 - 1.0)
        count++
      }
      if (state.rightHand && state.rightHand.length > 9) {
        const cx = (state.rightHand[0].x + state.rightHand[9].x) * 0.5
        const cy = (state.rightHand[0].y + state.rightHand[9].y) * 0.5
        hx += (1.0 - cx) * 2.0 - 1.0
        hy += -(cy * 2.0 - 1.0)
        count++
      }
      if (count > 0) {
        hx /= count
        hy /= count
      }
      // Map hand position to rotation (broader range for hands)
      rs.targetY = hx * Math.PI * 0.8  // horizontal → Y rotation
      rs.targetX = hy * Math.PI * 0.5  // vertical → X rotation
    } else {
      // Mouse mode: use smoothed mouse position
      const mx = state.smoothMouseX
      const my = state.smoothMouseY
      // Map mouse to rotation with moderate range
      rs.targetY = mx * Math.PI * 0.5
      rs.targetX = -my * Math.PI * 0.3

      // Add slow idle drift when mouse is near center
      const mouseActivity = Math.abs(mx) + Math.abs(my)
      if (mouseActivity < 0.1) {
        rs.targetY += Math.sin(t * 0.15) * 0.3
        rs.targetX += Math.cos(t * 0.1) * 0.15
      }
    }

    // Smooth spring-damper interpolation for organic feel
    const springStiffness = 2.5
    const damping = 0.82

    const forceX = (rs.targetX - rs.currentX) * springStiffness
    const forceY = (rs.targetY - rs.currentY) * springStiffness

    rs.velocityX = (rs.velocityX + forceX * 0.016) * damping
    rs.velocityY = (rs.velocityY + forceY * 0.016) * damping

    rs.currentX += rs.velocityX
    rs.currentY += rs.velocityY

    // Apply rotation
    if (meshRef.current) {
      meshRef.current.rotation.x = rs.currentX
      meshRef.current.rotation.y = rs.currentY
    }

    // Update mouse uniform for shader effects
    u.uMouse.value.set(state.smoothMouseX, state.smoothMouseY)

    // Update stretch uniforms
    u.uStretch.value = state.handStretch
    u.uStretchDir.value.set(state.handStretchDir[0], state.handStretchDir[1], 0)
  })

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <icosahedronGeometry args={[1.3, 4]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}
