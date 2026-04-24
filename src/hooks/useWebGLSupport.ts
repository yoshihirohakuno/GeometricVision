import { useState, useEffect } from 'react'
import { detectWebGLSupport } from '../lib/webgl'

export function useWebGLSupport() {
  const [support, setSupport] = useState({ webgl2: true, webgl1: true, supported: true })

  useEffect(() => {
    setSupport(detectWebGLSupport())
  }, [])

  return support
}
