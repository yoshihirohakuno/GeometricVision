import { create } from 'zustand'
import { EFFECTS_CONFIG } from '../config/effects'

export interface HandLandmark {
  x: number
  y: number
  z: number
}

export type QualityLevel = 'low' | 'medium' | 'high'
export type PatternType = 'grid' | 'hexagon' | 'triangle'

interface AppState {
  // Hand tracking
  leftHand: HandLandmark[] | null
  rightHand: HandLandmark[] | null
  leftPinching: boolean
  rightPinching: boolean
  setLeftHand: (landmarks: HandLandmark[] | null) => void
  setRightHand: (landmarks: HandLandmark[] | null) => void
  setLeftPinching: (v: boolean) => void
  setRightPinching: (v: boolean) => void

  // Hand stretch (two-hand distance for object deformation)
  handStretch: number
  handStretchDir: [number, number]
  setHandStretch: (amount: number, dirX: number, dirY: number) => void

  // Corner positions for plane deformation (normalized -1 to 1)
  corners: [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
  ]
  setCorners: (
    c: [
      [number, number],
      [number, number],
      [number, number],
      [number, number],
    ]
  ) => void

  // Effect state
  gridSize: number
  currentPaletteIndex: number
  pattern: PatternType

  cycleColorPalette: () => void
  refineGrid: () => void
  setPattern: (p: PatternType) => void
  setGridSize: (s: number) => void

  // Mouse fallback
  mouseX: number
  mouseY: number
  smoothMouseX: number
  smoothMouseY: number
  setMouse: (x: number, y: number) => void
  setSmoothMouse: (x: number, y: number) => void

  // UI state
  isLoaded: boolean
  setIsLoaded: (v: boolean) => void
  cameraEnabled: boolean
  setCameraEnabled: (v: boolean) => void
  cameraPermissionAsked: boolean
  setCameraPermissionAsked: (v: boolean) => void
  quality: QualityLevel
  setQuality: (q: QualityLevel) => void
  isFullscreen: boolean
  setIsFullscreen: (v: boolean) => void
  showHUD: boolean
  setShowHUD: (v: boolean) => void
  webglSupported: boolean
  setWebglSupported: (v: boolean) => void
}

export const useStore = create<AppState>((set, get) => ({
  // Hand tracking
  leftHand: null,
  rightHand: null,
  leftPinching: false,
  rightPinching: false,
  setLeftHand: (landmarks) => set({ leftHand: landmarks }),
  setRightHand: (landmarks) => set({ rightHand: landmarks }),
  setLeftPinching: (v) => set({ leftPinching: v }),
  setRightPinching: (v) => set({ rightPinching: v }),

  // Hand stretch
  handStretch: 0,
  handStretchDir: [1, 0] as [number, number],
  setHandStretch: (amount, dirX, dirY) =>
    set({ handStretch: amount, handStretchDir: [dirX, dirY] }),

  // Corners: [topLeft, topRight, bottomRight, bottomLeft]
  corners: [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ],
  setCorners: (c) => set({ corners: c }),

  // Effect state
  gridSize: EFFECTS_CONFIG.tessellation.gridSize,
  currentPaletteIndex: 0,
  pattern: EFFECTS_CONFIG.tessellation.pattern,

  cycleColorPalette: () => {
    const { currentPaletteIndex } = get()
    const next =
      (currentPaletteIndex + 1) % EFFECTS_CONFIG.colorPalettes.length
    set({ currentPaletteIndex: next })
  },

  refineGrid: () => {
    const { gridSize } = get()
    const { gridSizeMin, gridSizeMax, stepSize } = EFFECTS_CONFIG.tessellation
    const next = gridSize + stepSize
    set({ gridSize: next > gridSizeMax ? gridSizeMin : next })
  },

  setPattern: (p) => set({ pattern: p }),
  setGridSize: (s) => set({ gridSize: s }),

  // Mouse
  mouseX: 0,
  mouseY: 0,
  smoothMouseX: 0,
  smoothMouseY: 0,
  setMouse: (x, y) => set({ mouseX: x, mouseY: y }),
  setSmoothMouse: (x, y) => set({ smoothMouseX: x, smoothMouseY: y }),

  // UI
  isLoaded: false,
  setIsLoaded: (v) => set({ isLoaded: v }),
  cameraEnabled: false,
  setCameraEnabled: (v) => set({ cameraEnabled: v }),
  cameraPermissionAsked: false,
  setCameraPermissionAsked: (v) => set({ cameraPermissionAsked: v }),
  quality: 'medium',
  setQuality: (q) => set({ quality: q }),
  isFullscreen: false,
  setIsFullscreen: (v) => set({ isFullscreen: v }),
  showHUD: true,
  setShowHUD: (v) => set({ showHUD: v }),
  webglSupported: true,
  setWebglSupported: (v) => set({ webglSupported: v }),
}))
