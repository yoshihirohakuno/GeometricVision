import { useMemo } from 'react'
import {
  EffectComposer,
  Bloom,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useStore } from '../stores/useStore'
import { EFFECTS_CONFIG } from '../config/effects'

export function PostEffects() {
  const quality = useStore((s) => s.quality)
  const config = EFFECTS_CONFIG.quality[quality]

  const settings = useMemo(() => EFFECTS_CONFIG.postprocess, [])

  if (!config.postprocess) return null

  return (
    <EffectComposer multisampling={0} depthBuffer={false}>
      <Bloom
        intensity={settings.bloom.intensity}
        luminanceThreshold={settings.bloom.luminanceThreshold}
        luminanceSmoothing={settings.bloom.luminanceSmoothing}
        mipmapBlur
      />
      <Vignette
        darkness={settings.vignette.darkness}
        offset={settings.vignette.offset}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  )
}
