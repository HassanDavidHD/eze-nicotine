"use client";

import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { LIGHTING } from "@/lib/heroConfig";

/** Optional subtle bloom. Only bright additive glow passes the threshold. */
export function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={LIGHTING.bloom.threshold}
        luminanceSmoothing={0.2}
        intensity={LIGHTING.bloom.intensity}
        mipmapBlur
      />
    </EffectComposer>
  );
}
