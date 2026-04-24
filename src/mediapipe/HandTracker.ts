import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

export interface HandResult {
  landmarks: { x: number; y: number; z: number }[][]
  handedness: { categoryName: string }[][]
}

let handLandmarker: HandLandmarker | null = null
let lastTimestamp = -1

export async function initHandTracker(): Promise<void> {
  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
  )

  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

export function detectHands(
  video: HTMLVideoElement,
  timestamp: number
): HandResult | null {
  if (!handLandmarker) return null
  if (timestamp <= lastTimestamp) return null
  lastTimestamp = timestamp

  try {
    const result = handLandmarker.detectForVideo(video, timestamp)
    return {
      landmarks: result.landmarks,
      handedness: result.handednesses,
    }
  } catch {
    return null
  }
}

export function destroyHandTracker(): void {
  if (handLandmarker) {
    handLandmarker.close()
    handLandmarker = null
  }
  lastTimestamp = -1
}
