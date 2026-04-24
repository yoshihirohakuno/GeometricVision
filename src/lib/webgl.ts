/**
 * WebGL検出・能力チェックユーティリティ
 */

export function detectWebGLSupport(): {
  webgl2: boolean
  webgl1: boolean
  supported: boolean
} {
  const canvas = document.createElement('canvas')
  const webgl2 = !!(
    canvas.getContext('webgl2') ||
    canvas.getContext('experimental-webgl2')
  )
  const webgl1 = !!(
    canvas.getContext('webgl') ||
    canvas.getContext('experimental-webgl')
  )
  canvas.remove()

  return {
    webgl2,
    webgl1,
    supported: webgl2 || webgl1,
  }
}

export function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
}

export function checkCameraSupport(): boolean {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
}
