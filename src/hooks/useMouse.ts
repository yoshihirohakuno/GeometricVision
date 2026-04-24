import { useEffect, useCallback } from 'react'
import { useStore } from '../stores/useStore'
import { lerp } from '../lib/math'
import { EFFECTS_CONFIG } from '../config/effects'

export function useMouse() {
  const setMouse = useStore((s) => s.setMouse)
  const setSmoothMouse = useStore((s) => s.setSmoothMouse)

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = -(e.clientY / window.innerHeight) * 2 + 1
      setMouse(x, y)
    },
    [setMouse]
  )

  // Mouse smoothing loop + corner deformation in mouse mode
  useEffect(() => {
    let raf: number

    const smooth = () => {
      const state = useStore.getState()
      const sm = EFFECTS_CONFIG.mouse.smoothing

      const sx = lerp(state.smoothMouseX, state.mouseX, sm)
      const sy = lerp(state.smoothMouseY, state.mouseY, sm)
      state.setSmoothMouse(sx, sy)

      // In mouse mode: deform corners based on mouse position
      // This creates a visible "push" effect on the plane
      if (!state.cameraEnabled) {
        const mx = sx * 0.3 // scale down influence
        const my = sy * 0.3

        // Corners pull toward mouse position
        const corners: [[number, number], [number, number], [number, number], [number, number]] = [
          [-1.0 + mx * 0.4, 1.0 + my * 0.4],   // TL
          [1.0 + mx * 0.4, 1.0 + my * 0.4],     // TR
          [1.0 + mx * 0.2, -1.0 + my * 0.2],    // BR
          [-1.0 + mx * 0.2, -1.0 + my * 0.2],   // BL
        ]
        state.setCorners(corners)
      }

      raf = requestAnimationFrame(smooth)
    }

    raf = requestAnimationFrame(smooth)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [handleMouseMove])
}
