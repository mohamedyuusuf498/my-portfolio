import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/hooks";

const LETTERS = ["M", "Y", "A"];

type Phase = "loading" | "exiting" | "done";

export default function Preloader({ onReveal }: { onReveal: () => void }) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    document.body.style.overflow = phase === "loading" ? "hidden" : "";
  }, [phase]);

  const beginExit = useCallback(() => {
    setPhase("exiting");
    onReveal();
  }, [onReveal]);

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(beginExit, 200);
      return () => clearTimeout(t);
    }

    const start = performance.now();
    const duration = 1400;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(beginExit, 300);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, beginExit]);

  if (phase === "done") return null;

  const exiting = phase === "exiting";

  return (
    <motion.div
      data-preloader
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-8 bg-ink"
      animate={{ clipPath: exiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (exiting) setPhase("done");
      }}
    >
      <div className="flex items-baseline gap-1 overflow-hidden font-display text-6xl font-bold tracking-tight sm:text-7xl">
        {LETTERS.map((letter, i) => (
          <motion.span
            key={letter + i}
            initial={{ y: "110%", opacity: 0, filter: "blur(12px)" }}
            animate={
              exiting
                ? { y: "-110%", opacity: 0, filter: "blur(12px)" }
                : { y: "0%", opacity: 1, filter: "blur(0px)" }
            }
            transition={{
              duration: 0.7,
              delay: exiting ? i * 0.05 : 0.15 + i * 0.12,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-gradient inline-block"
          >
            {letter}
          </motion.span>
        ))}
      </div>

      {!reducedMotion && (
        <div className="flex items-center gap-3 font-mono text-xs text-mist-dim">
          <span className="h-px w-16 overflow-hidden bg-white/10">
            <span
              className="block h-full bg-gradient-to-r from-blue to-violet"
              style={{ width: `${progress}%`, transition: "width 100ms linear" }}
            />
          </span>
          <span className="tabular-nums">{progress}%</span>
        </div>
      )}
    </motion.div>
  );
}
