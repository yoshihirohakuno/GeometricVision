import { useState, useCallback } from 'react'
import { useStore } from '../stores/useStore'
import { useWebGLSupport } from '../hooks/useWebGLSupport'
import { useCamera } from '../hooks/useCamera'
import { useHandTracking } from '../hooks/useHandTracking'
import { useMouse } from '../hooks/useMouse'
import { checkCameraSupport } from '../lib/webgl'
import { MainScene } from '../scene/MainScene'
import { Loading } from '../components/Loading'
import { CameraPermission } from '../components/CameraPermission'
import { HUD } from '../components/HUD'
import { Fallback } from '../components/Fallback'

export function App() {
  const { supported } = useWebGLSupport()
  const [phase, setPhase] = useState<'loading' | 'permission' | 'running'>(
    'loading'
  )

  const cameraEnabled = useStore((s) => s.cameraEnabled)
  const setCameraEnabled = useStore((s) => s.setCameraEnabled)
  const setCameraPermissionAsked = useStore((s) => s.setCameraPermissionAsked)

  const { videoRef, startCamera } = useCamera()

  // Hand tracking
  useHandTracking(videoRef)

  // Mouse fallback
  useMouse()

  const handleLoadingComplete = useCallback(() => {
    if (checkCameraSupport()) {
      setPhase('permission')
    } else {
      setPhase('running')
    }
  }, [])

  const handleCameraAllow = useCallback(async () => {
    setCameraPermissionAsked(true)
    try {
      await startCamera()
      setCameraEnabled(true)
    } catch {
      console.warn('Camera access denied')
    }
    setPhase('running')
  }, [startCamera, setCameraEnabled, setCameraPermissionAsked])

  const handleCameraDeny = useCallback(() => {
    setCameraPermissionAsked(true)
    setCameraEnabled(false)
    setPhase('running')
  }, [setCameraEnabled, setCameraPermissionAsked])

  // Fallback for no WebGL
  if (!supported) {
    return <Fallback />
  }

  return (
    <>
      {/* Loading screen */}
      {phase === 'loading' && <Loading onComplete={handleLoadingComplete} />}

      {/* Camera permission dialog */}
      {phase === 'permission' && (
        <CameraPermission
          onAllow={handleCameraAllow}
          onDeny={handleCameraDeny}
        />
      )}

      {/* Main WebGL scene (always mounted, but behind overlays) */}
      <MainScene />

      {/* HUD controls */}
      {phase === 'running' && <HUD />}
    </>
  )
}
