import { useState, useEffect } from 'react'
import styles from './Loading.module.css'
import { EFFECTS_CONFIG } from '../config/effects'

interface Props {
  onComplete: () => void
}

export function Loading({ onComplete }: Props) {
  const [progress, setProgress] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [status, setStatus] = useState('Initializing...')

  useEffect(() => {
    const startTime = Date.now()
    const minTime = EFFECTS_CONFIG.loading.minDisplayTime

    // Simulate loading progress
    const steps = [
      { progress: 20, status: 'Loading shaders...' },
      { progress: 45, status: 'Building geometry...' },
      { progress: 70, status: 'Preparing textures...' },
      { progress: 90, status: 'Initializing scene...' },
      { progress: 100, status: 'Ready' },
    ]

    let i = 0
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i].progress)
        setStatus(steps[i].status)
        i++
      } else {
        clearInterval(interval)
        const elapsed = Date.now() - startTime
        const remaining = Math.max(0, minTime - elapsed)

        setTimeout(() => {
          setHidden(true)
          setTimeout(onComplete, EFFECTS_CONFIG.loading.fadeOutDuration)
        }, remaining)
      }
    }, 300)

    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <div className={`${styles.loading} ${hidden ? styles.hidden : ''}`}>
      <div className={styles.logoContainer}>
        <div className={styles.hexagon}>
          <svg viewBox="0 0 100 100">
            <path d="M50 5 L93 27.5 L93 72.5 L50 95 L7 72.5 L7 27.5 Z" />
          </svg>
        </div>
        <div className={styles.hexInner}>
          <svg viewBox="0 0 100 100">
            <path d="M50 5 L93 27.5 L93 72.5 L50 95 L7 72.5 L7 27.5 Z" />
          </svg>
        </div>
      </div>

      <div className={styles.title}>Geometric Vision</div>

      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>

      <div className={styles.statusText}>{status}</div>
    </div>
  )
}
