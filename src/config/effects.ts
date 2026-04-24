/**
 * 全演出パラメータの集約定義
 * ハードコードを避け、後調整を容易にする
 */

export interface ColorPalette {
  name: string
  colors: [string, string, string, string]
}

export const EFFECTS_CONFIG = {
  tessellation: {
    gridSize: 16,
    gridSizeMin: 4,
    gridSizeMax: 64,
    stepSize: 4,
    pattern: 'hexagon' as 'grid' | 'hexagon' | 'triangle',
    cellGap: 0.005,
    refraction: 0.08,
    edgeBrightness: 1.8,
  },

  colorPalettes: [
    { name: 'Amethyst', colors: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#7C3AED'] },
    { name: 'Sapphire', colors: ['#3B82F6', '#60A5FA', '#93C5FD', '#2563EB'] },
    { name: 'Emerald', colors: ['#10B981', '#34D399', '#6EE7B7', '#059669'] },
    { name: 'Ruby', colors: ['#EF4444', '#F87171', '#FCA5A5', '#DC2626'] },
    { name: 'Topaz', colors: ['#F59E0B', '#FBBF24', '#FCD34D', '#D97706'] },
    { name: 'Prism', colors: ['#E2E8F0', '#CBD5E1', '#94A3B8', '#F8FAFC'] },
  ] as ColorPalette[],

  hand: {
    smoothing: 0.12,
    pinchThreshold: 0.06,
    pinchCooldownMs: 400,
  },

  mouse: {
    sensitivity: 0.6,
    smoothing: 0.08,
    influenceRadius: 0.35,
  },

  particles: {
    count: 3000,
    size: 2.0,
    speed: 0.15,
    spread: 8,
    color: '#8B5CF6',
    opacity: 0.35,
  },

  postprocess: {
    bloom: { intensity: 0.35, luminanceThreshold: 0.65, luminanceSmoothing: 0.3 },
    chromaticAberration: { offset: [0.002, 0.002] as [number, number] },
    vignette: { darkness: 0.5, offset: 0.3 },
  },

  quality: {
    low: { gridSize: 8, particles: 500, postprocess: false, dpr: 0.75 },
    medium: { gridSize: 16, particles: 2000, postprocess: true, dpr: 1 },
    high: { gridSize: 32, particles: 4000, postprocess: true, dpr: 1.5 },
  },

  loading: {
    minDisplayTime: 1800,
    fadeOutDuration: 800,
  },
} as const
