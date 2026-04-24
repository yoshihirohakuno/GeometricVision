import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'
import { hexToRgbNormalized } from '../lib/math'
import vertexShader from '../shaders/tessellation.vert?raw'
import fragmentShader from '../shaders/tessellation.frag?raw'

interface Props {
  videoElement: HTMLVideoElement | null
}

export function TessellationPlane({ videoElement }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const videoTexRef = useRef<THREE.VideoTexture | null>(null)
  const canvasTexRef = useRef<THREE.CanvasTexture | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const initializedRef = useRef(false)

  const gridSize = useStore((s) => s.gridSize)
  const currentPaletteIndex = useStore((s) => s.currentPaletteIndex)
  const pattern = useStore((s) => s.pattern)
  const cameraEnabled = useStore((s) => s.cameraEnabled)

  // Create procedural canvas texture immediately
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    canvasRef.current = canvas

    const ctx = canvas.getContext('2d')!
    drawProceduralPattern(ctx, 512, 512, 0)

    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.needsUpdate = true
    canvasTexRef.current = tex
    initializedRef.current = true

    return () => {
      tex.dispose()
    }
  }, [])

  // Create video texture when camera is enabled
  useEffect(() => {
    if (videoElement && cameraEnabled) {
      const tex = new THREE.VideoTexture(videoElement)
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.format = THREE.RGBAFormat
      videoTexRef.current = tex

      return () => {
        tex.dispose()
        videoTexRef.current = null
      }
    }
  }, [videoElement, cameraEnabled])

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

  // Initial placeholder texture (1x1 magenta)
  const placeholderTex = useMemo(() => {
    const data = new Uint8Array([30, 10, 50, 255])
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
    tex.needsUpdate = true
    return tex
  }, [])

  const uniforms = useMemo(
    () => ({
      uVideoTexture: { value: placeholderTex },
      uTime: { value: 0 },
      uGridSize: { value: EFFECTS_CONFIG.tessellation.gridSize },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
      uPaletteColors: {
        value: [
          new THREE.Vector3(0.55, 0.36, 0.96),
          new THREE.Vector3(0.65, 0.55, 0.98),
          new THREE.Vector3(0.77, 0.71, 0.99),
          new THREE.Vector3(0.49, 0.23, 0.93),
        ],
      },
      uRefraction: { value: EFFECTS_CONFIG.tessellation.refraction },
      uEdgeBrightness: { value: EFFECTS_CONFIG.tessellation.edgeBrightness },
      uCellGap: { value: EFFECTS_CONFIG.tessellation.cellGap },
      uPattern: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uCorners: {
        value: [
          new THREE.Vector2(-1, 1),
          new THREE.Vector2(1, 1),
          new THREE.Vector2(1, -1),
          new THREE.Vector2(-1, -1),
        ],
      },
      uCornerInfluence: { value: 0 },
    }),
    [placeholderTex]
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

    // Update corners
    const currentCorners = useStore.getState().corners
    for (let i = 0; i < 4; i++) {
      u.uCorners.value[i].set(currentCorners[i][0], currentCorners[i][1])
    }

    // Corner influence — always active for deformation
    // In camera mode: hand-driven, in mouse mode: mouse-driven
    const cameraOn = useStore.getState().cameraEnabled
    const hasHands =
      useStore.getState().leftHand !== null ||
      useStore.getState().rightHand !== null
    const targetInfluence = cameraOn ? (hasHands ? 0.7 : 0.1) : 0.5
    u.uCornerInfluence.value +=
      (targetInfluence - u.uCornerInfluence.value) * 0.06

    // Mouse
    const { smoothMouseX, smoothMouseY } = useStore.getState()
    u.uMouse.value.set(smoothMouseX, smoothMouseY)

    // Update texture source
    if (cameraEnabled && videoTexRef.current) {
      u.uVideoTexture.value = videoTexRef.current
    } else if (canvasTexRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')!
      drawProceduralPattern(ctx, 512, 512, t)
      canvasTexRef.current.needsUpdate = true
      u.uVideoTexture.value = canvasTexRef.current
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <planeGeometry args={[2.4, 2.4, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={false}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}

/**
 * Draw a procedural geometric pattern when camera is not available
 */
function drawProceduralPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
) {
  // Dark gradient background
  const grad = ctx.createLinearGradient(
    w * 0.5 + Math.cos(time * 0.2) * w * 0.3,
    0,
    w * 0.5 + Math.sin(time * 0.15) * w * 0.3,
    h
  )
  grad.addColorStop(0, '#0a0520')
  grad.addColorStop(0.3, '#150a30')
  grad.addColorStop(0.6, '#0a1530')
  grad.addColorStop(1, '#050a20')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Draw flowing geometric shapes
  const numShapes = 18
  for (let i = 0; i < numShapes; i++) {
    const phase = time * 0.15 + (i / numShapes) * Math.PI * 2
    const x = w * 0.5 + Math.cos(phase * 1.3 + i * 0.7) * w * 0.35
    const y = h * 0.5 + Math.sin(phase * 0.9 + i * 0.5) * h * 0.35
    const size = 25 + Math.sin(time * 0.4 + i * 0.6) * 18 + i * 2

    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(phase * 0.5 + i * 0.3)

    const hue = (i * 50 + time * 15) % 360
    const sat = 50 + Math.sin(time * 0.3 + i) * 15
    const lightness = 25 + Math.sin(time * 0.5 + i * 0.4) * 10

    ctx.globalAlpha = 0.12 + Math.sin(time * 0.3 + i * 0.7) * 0.06

    if (i % 4 === 0) {
      drawHexagon(ctx, 0, 0, size)
      const hGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
      hGrad.addColorStop(0, `hsla(${hue}, ${sat}%, ${lightness + 15}%, 0.4)`)
      hGrad.addColorStop(1, `hsla(${hue}, ${sat}%, ${lightness}%, 0.05)`)
      ctx.fillStyle = hGrad
      ctx.fill()
      ctx.strokeStyle = `hsla(${hue}, ${sat + 10}%, ${lightness + 20}%, 0.6)`
      ctx.lineWidth = 1.5
      ctx.stroke()
    } else if (i % 4 === 1) {
      drawTriangle(ctx, 0, 0, size * 0.9)
      ctx.fillStyle = `hsla(${hue + 120}, ${sat}%, ${lightness}%, 0.15)`
      ctx.fill()
      ctx.strokeStyle = `hsla(${hue + 120}, ${sat}%, ${lightness + 25}%, 0.5)`
      ctx.lineWidth = 1
      ctx.stroke()
    } else if (i % 4 === 2) {
      ctx.beginPath()
      ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2)
      ctx.strokeStyle = `hsla(${hue + 60}, ${sat + 10}%, ${lightness + 15}%, 0.5)`
      ctx.lineWidth = 1
      ctx.stroke()
      // Inner ring
      ctx.beginPath()
      ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${hue + 60}, ${sat}%, ${lightness + 20}%, 0.2)`
      ctx.fill()
    } else {
      // Diamond
      ctx.beginPath()
      ctx.moveTo(0, -size * 0.5)
      ctx.lineTo(size * 0.3, 0)
      ctx.lineTo(0, size * 0.5)
      ctx.lineTo(-size * 0.3, 0)
      ctx.closePath()
      ctx.strokeStyle = `hsla(${hue + 180}, ${sat}%, ${lightness + 10}%, 0.4)`
      ctx.lineWidth = 1
      ctx.stroke()
    }

    ctx.restore()
  }

  // Center glow
  ctx.save()
  const centerGrad = ctx.createRadialGradient(
    w / 2 + Math.sin(time * 0.3) * 30,
    h / 2 + Math.cos(time * 0.2) * 20,
    0,
    w / 2,
    h / 2,
    w * 0.4
  )
  centerGrad.addColorStop(0, 'rgba(139, 92, 246, 0.06)')
  centerGrad.addColorStop(0.4, 'rgba(59, 130, 246, 0.03)')
  centerGrad.addColorStop(1, 'transparent')
  ctx.fillStyle = centerGrad
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // Subtle grid overlay
  ctx.save()
  ctx.globalAlpha = 0.03
  ctx.strokeStyle = '#8B5CF6'
  ctx.lineWidth = 0.5
  const gridStep = 32
  for (let gx = 0; gx < w; gx += gridStep) {
    ctx.beginPath()
    ctx.moveTo(gx, 0)
    ctx.lineTo(gx, h)
    ctx.stroke()
  }
  for (let gy = 0; gy < h; gy += gridStep) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(w, gy)
    ctx.stroke()
  }
  ctx.restore()
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6
    const px = x + r * Math.cos(angle)
    const py = y + r * Math.sin(angle)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath()
  for (let i = 0; i < 3; i++) {
    const angle = ((Math.PI * 2) / 3) * i - Math.PI / 2
    const px = x + r * Math.cos(angle)
    const py = y + r * Math.sin(angle)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}
