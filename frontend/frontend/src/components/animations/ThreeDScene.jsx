import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { hasWebGL } from '../../utils/webgl';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/** Shared canvas wrapper: static fallback without WebGL, a single frame when the user prefers reduced motion. */
export default function ThreeDScene({ children, camera = { position: [0, 0, 6], fov: 50 }, className = 'scene', fallback }) {
  const reduced = useReducedMotion();
  if (!hasWebGL()) return fallback ?? <div className="scene-fallback" aria-hidden="true" />;
  return (
    <div className={className} aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={camera} frameloop={reduced ? 'demand' : 'always'} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
