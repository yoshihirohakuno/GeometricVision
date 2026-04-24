import { EFFECTS_CONFIG } from '../config/effects'

interface LandmarkPoint {
  x: number
  y: number
  z: number
}

/**
 * Check if thumb and index finger are pinching
 */
export function isPinching(landmarks: LandmarkPoint[]): boolean {
  if (!landmarks || landmarks.length < 9) return false

  // Thumb tip = 4, Index finger tip = 8
  const thumb = landmarks[4]
  const index = landmarks[8]
  const dist = Math.sqrt(
    (thumb.x - index.x) ** 2 +
    (thumb.y - index.y) ** 2 +
    (thumb.z - index.z) ** 2
  )

  return dist < EFFECTS_CONFIG.hand.pinchThreshold
}

/**
 * Get the center position of the hand (wrist landmark)
 */
export function getHandCenter(landmarks: LandmarkPoint[]): {
  x: number
  y: number
} {
  if (!landmarks || landmarks.length === 0) return { x: 0.5, y: 0.5 }
  // Wrist = 0
  return { x: landmarks[0].x, y: landmarks[0].y }
}

/**
 * Get bounding box corners from hand landmarks
 * Returns [x, y] normalized 0-1
 */
export function getHandBounds(landmarks: LandmarkPoint[]): {
  minX: number
  minY: number
  maxX: number
  maxY: number
} {
  let minX = 1,
    minY = 1,
    maxX = 0,
    maxY = 0
  for (const lm of landmarks) {
    minX = Math.min(minX, lm.x)
    maxX = Math.max(maxX, lm.x)
    minY = Math.min(minY, lm.y)
    maxY = Math.max(maxY, lm.y)
  }
  return { minX, minY, maxX, maxY }
}

/**
 * Pinch click detector with cooldown
 */
export class PinchClickDetector {
  private wasPinching = false
  private lastClickTime = 0
  private cooldownMs: number

  constructor(cooldownMs = EFFECTS_CONFIG.hand.pinchCooldownMs) {
    this.cooldownMs = cooldownMs
  }

  /**
   * Returns true once when a pinch starts (falling edge detection)
   */
  update(pinching: boolean): boolean {
    const now = Date.now()
    const clicked =
      pinching && !this.wasPinching && now - this.lastClickTime > this.cooldownMs
    if (clicked) this.lastClickTime = now
    this.wasPinching = pinching
    return clicked
  }

  reset(): void {
    this.wasPinching = false
    this.lastClickTime = 0
  }
}
