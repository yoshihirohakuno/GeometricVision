import { useEffect, useRef, useCallback } from 'react'
import { useStore } from '../stores/useStore'
import {
  initHandTracker,
  detectHands,
  destroyHandTracker,
} from '../mediapipe/HandTracker'
import {
  isPinching,
  getHandCenter,
  PinchClickDetector,
} from '../mediapipe/gestures'
import { lerp } from '../lib/math'
import { EFFECTS_CONFIG } from '../config/effects'

export function useHandTracking(
  videoRef: React.RefObject<HTMLVideoElement | null>
) {
  const rafRef = useRef<number>(0)
  const leftClickDetector = useRef(new PinchClickDetector())
  const rightClickDetector = useRef(new PinchClickDetector())
  const smoothCorners = useRef<
    [[number, number], [number, number], [number, number], [number, number]]
  >([
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ])

  const cameraEnabled = useStore((s) => s.cameraEnabled)

  const loop = useCallback(() => {
    const video = videoRef.current
    if (!video || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(loop)
      return
    }

    const result = detectHands(video, performance.now())
    if (result && result.landmarks.length > 0) {
      // Classify left/right hands
      let leftLandmarks: { x: number; y: number; z: number }[] | null = null
      let rightLandmarks: { x: number; y: number; z: number }[] | null = null

      for (let i = 0; i < result.landmarks.length; i++) {
        const handedness = result.handedness[i]?.[0]?.categoryName
        // MediaPipe mirrors, so "Left" in result = right hand
        if (handedness === 'Left') {
          rightLandmarks = result.landmarks[i]
        } else {
          leftLandmarks = result.landmarks[i]
        }
      }

      useStore.getState().setLeftHand(leftLandmarks)
      useStore.getState().setRightHand(rightLandmarks)

      // Pinch detection
      const leftPinch = leftLandmarks ? isPinching(leftLandmarks) : false
      const rightPinch = rightLandmarks ? isPinching(rightLandmarks) : false

      useStore.getState().setLeftPinching(leftPinch)
      useStore.getState().setRightPinching(rightPinch)

      // Click handlers
      if (leftClickDetector.current.update(leftPinch)) {
        useStore.getState().cycleColorPalette()
      }
      if (rightClickDetector.current.update(rightPinch)) {
        useStore.getState().refineGrid()
      }

      // --- Two-hand stretch detection ---
      if (leftLandmarks && rightLandmarks) {
        const lc = getHandCenter(leftLandmarks)
        const rc = getHandCenter(rightLandmarks)
        // Convert to screen-space (-1..1)
        const lx = (1.0 - lc.x) * 2.0 - 1.0
        const ly = (1.0 - lc.y) * 2.0 - 1.0
        const rx = (1.0 - rc.x) * 2.0 - 1.0
        const ry = (1.0 - rc.y) * 2.0 - 1.0

        // Distance between hands
        const dx = rx - lx
        const dy = ry - ly
        const dist = Math.sqrt(dx * dx + dy * dy)

        // Normalize direction
        const dirLen = Math.max(dist, 0.001)
        const dirX = dx / dirLen
        const dirY = dy / dirLen

        // Map distance to stretch factor
        // Resting position is roughly dist ≈ 0.5-0.8
        // Stretch starts when hands move further apart
        const stretchAmount = Math.max(0, (dist - 0.4) * 1.5)
        useStore.getState().setHandStretch(stretchAmount, dirX, dirY)
      } else {
        // Decay stretch when hands disappear
        const current = useStore.getState().handStretch
        if (current > 0.01) {
          const dir = useStore.getState().handStretchDir
          useStore.getState().setHandStretch(current * 0.9, dir[0], dir[1])
        } else if (current > 0) {
          useStore.getState().setHandStretch(0, 1, 0)
        }
      }

      // Update corner deformation from hand positions
      const sm = EFFECTS_CONFIG.hand.smoothing
      const target: [[number, number], [number, number], [number, number], [number, number]] = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ]

      if (leftLandmarks) {
        const lc = getHandCenter(leftLandmarks)
        const lx = (1.0 - lc.x) * 2.0 - 1.0
        const ly = (1.0 - lc.y) * 2.0 - 1.0
        target[0] = [lx - 0.3, ly + 0.3]
        target[3] = [lx - 0.3, ly - 0.3]
      }

      if (rightLandmarks) {
        const rc = getHandCenter(rightLandmarks)
        const rx = (1.0 - rc.x) * 2.0 - 1.0
        const ry = (1.0 - rc.y) * 2.0 - 1.0
        target[1] = [rx + 0.3, ry + 0.3]
        target[2] = [rx + 0.3, ry - 0.3]
      }

      // Smooth corners
      for (let i = 0; i < 4; i++) {
        smoothCorners.current[i][0] = lerp(
          smoothCorners.current[i][0],
          target[i][0],
          sm
        )
        smoothCorners.current[i][1] = lerp(
          smoothCorners.current[i][1],
          target[i][1],
          sm
        )
      }

      useStore.getState().setCorners([...smoothCorners.current])
    } else {
      useStore.getState().setLeftHand(null)
      useStore.getState().setRightHand(null)
      // Decay stretch
      const current = useStore.getState().handStretch
      if (current > 0.01) {
        const dir = useStore.getState().handStretchDir
        useStore.getState().setHandStretch(current * 0.92, dir[0], dir[1])
      } else if (current > 0) {
        useStore.getState().setHandStretch(0, 1, 0)
      }
    }

    rafRef.current = requestAnimationFrame(loop)
  }, [videoRef])

  useEffect(() => {
    if (!cameraEnabled) return

    let mounted = true

    const start = async () => {
      try {
        await initHandTracker()
        if (mounted) {
          rafRef.current = requestAnimationFrame(loop)
        }
      } catch (err) {
        console.error('Failed to init hand tracker:', err)
      }
    }

    start()

    return () => {
      mounted = false
      cancelAnimationFrame(rafRef.current)
      destroyHandTracker()
      leftClickDetector.current.reset()
      rightClickDetector.current.reset()
    }
  }, [cameraEnabled, loop])
}
