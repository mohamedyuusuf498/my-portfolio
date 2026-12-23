import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Full-page 3D landscape behind the site. three.js and the models load
 * after first paint (separate chunk), then the scene fades in.
 */
export default function Landscape() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dispose: (() => void) | null = null;
    let cancelled = false;

    const lowPower =
      window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ||
      (navigator.hardwareConcurrency ?? 8) <= 4;

    const start = () =>
      import("@/lib/landscape")
        .then(({ createLandscape }) => {
          if (cancelled) return;
          const l = createLandscape(canvas, {
            reducedMotion,
            lowPower,
            onReady: () => !cancelled && setReady(true),
          });
          dispose = () => l.dispose();
        })
        .catch(() => {
          /* no WebGL: the plain dark background stays */
        });

    const handle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
      : window.setTimeout(() => void start(), 300);

    return () => {
      cancelled = true;
      if (typeof handle === "number" && !window.requestIdleCallback) window.clearTimeout(handle);
      else window.cancelIdleCallback?.(handle as number);
      dispose?.();
      setReady(false);
    };
  }, [reducedMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas
        ref={canvasRef}
        className="h-full w-full transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: ready ? 1 : 0 }}
      />
      {/* Veil: keeps text readable over the scene */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 45%, rgba(10,10,15,0.32) 0%, rgba(10,10,15,0.42) 65%, rgba(10,10,15,0.6) 100%), linear-gradient(180deg, rgba(10,10,15,0.3), rgba(10,10,15,0) 35%, rgba(10,10,15,0.1))",
        }}
      />
    </div>
  );
}
