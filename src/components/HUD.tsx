import { useCallback } from 'react'
import styles from './HUD.module.css'
import { useStore, type QualityLevel, type PatternType } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'

export function HUD() {
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const pattern = useStore((s) => s.pattern)
  const setPattern = useStore((s) => s.setPattern)
  const cameraEnabled = useStore((s) => s.cameraEnabled)
  const currentPaletteIndex = useStore((s) => s.currentPaletteIndex)
  const cycleColorPalette = useStore((s) => s.cycleColorPalette)
  const refineGrid = useStore((s) => s.refineGrid)
  const gridSize = useStore((s) => s.gridSize)
  const leftHand = useStore((s) => s.leftHand)
  const rightHand = useStore((s) => s.rightHand)

  const isFullscreen = useStore((s) => s.isFullscreen)
  const setIsFullscreen = useStore((s) => s.setIsFullscreen)

  const palette = EFFECTS_CONFIG.colorPalettes[currentPaletteIndex]

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }, [setIsFullscreen])

  const qualities: QualityLevel[] = ['low', 'medium', 'high']
  const patterns: { key: PatternType; label: string }[] = [
    { key: 'grid', label: '▦' },
    { key: 'hexagon', label: '⬡' },
    { key: 'triangle', label: '△' },
  ]

  return (
    <div className={styles.hud}>
      {/* Top-left title */}
      <div className={styles.titleArea}>
        <div className={styles.appTitle}>Geometric Vision</div>
        <div className={styles.appSubtitle}>Interactive WebGL Experience</div>
      </div>

      {/* Top-right status */}
      <div className={styles.status}>
        <div className={styles.statusBadge}>
          <span
            className={`${styles.dot} ${cameraEnabled ? styles.dotActive : ''}`}
          />
          {cameraEnabled ? 'Camera Active' : 'Mouse Mode'}
        </div>
        {cameraEnabled && (
          <div className={styles.statusBadge}>
            <span
              className={`${styles.dot} ${leftHand ? styles.dotActive : ''}`}
            />
            L Hand
            <span
              className={`${styles.dot} ${rightHand ? styles.dotActive : ''}`}
            />
            R Hand
          </div>
        )}
      </div>

      {/* Bottom-left controls */}
      <div className={styles.controls}>
        {/* Quality */}
        <div className={styles.controlRow}>
          {qualities.map((q) => (
            <button
              key={q}
              className={`${styles.btn} ${quality === q ? styles.active : ''}`}
              onClick={() => setQuality(q)}
              id={`quality-${q}-btn`}
            >
              {q.charAt(0).toUpperCase() + q.slice(1)}
            </button>
          ))}
        </div>

        {/* Pattern */}
        <div className={styles.controlRow}>
          {patterns.map((p) => (
            <button
              key={p.key}
              className={`${styles.btn} ${styles.btnIcon} ${
                pattern === p.key ? styles.active : ''
              }`}
              onClick={() => setPattern(p.key)}
              id={`pattern-${p.key}-btn`}
              title={p.key}
            >
              {p.label}
            </button>
          ))}

          {/* Color palette */}
          <button
            className={styles.btn}
            onClick={cycleColorPalette}
            id="palette-btn"
          >
            {palette.name}
            <span className={styles.paletteIndicator}>
              {palette.colors.map((c, i) => (
                <span
                  key={i}
                  className={styles.colorDot}
                  style={{ background: c }}
                />
              ))}
            </span>
          </button>
        </div>

        {/* Grid & Fullscreen */}
        <div className={styles.controlRow}>
          <button
            className={styles.btn}
            onClick={refineGrid}
            id="grid-btn"
          >
            Grid: {gridSize}
          </button>
          <button
            className={`${styles.btn} ${styles.btnIcon}`}
            onClick={toggleFullscreen}
            id="fullscreen-btn"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? '⊡' : '⊞'}
          </button>
        </div>
      </div>

      {/* Bottom-right guide */}
      <div className={styles.guide}>
        {cameraEnabled ? (
          <>
            <div className={styles.guideItem}>
              <span className={styles.guideIcon}>🤲</span>
              両手で形を操作
            </div>
            <div className={styles.guideItem}>
              <span className={styles.guideIcon}>✋</span>
              左手ピンチ → 色チェンジ
            </div>
            <div className={styles.guideItem}>
              <span className={styles.guideIcon}>🤚</span>
              右手ピンチ → 細分化
            </div>
          </>
        ) : (
          <>
            <div className={styles.guideItem}>
              <span className={styles.guideIcon}>🖱️</span>
              マウスで演出が変化
            </div>
            <div className={styles.guideItem}>
              <span className={styles.guideIcon}>⬡</span>
              下部UIでカスタマイズ
            </div>
          </>
        )}
      </div>
    </div>
  )
}
