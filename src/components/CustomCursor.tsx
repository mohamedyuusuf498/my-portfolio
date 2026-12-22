import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";

export default function CustomCursor() {
  const isFine = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const active = isFine && !reducedMotion;

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const dotX = useSpring(mouseX, { stiffness: 1000, damping: 60, mass: 0.3 });
  const dotY = useSpring(mouseY, { stiffness: 1000, damping: 60, mass: 0.3 });
  const glowX = useSpring(mouseX, { stiffness: 160, damping: 24, mass: 0.7 });
  const glowY = useSpring(mouseY, { stiffness: 160, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add("has-custom-cursor");

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
    };
    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      setIsHovering(!!target.closest("a, button, [data-cursor-hover]"));
    };
    const handleLeave = () => setIsVisible(false);

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseover", handleOver);
    document.documentElement.addEventListener("mouseleave", handleLeave);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseover", handleOver);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
    };
  }, [active, mouseX, mouseY]);

  if (!active) return null;

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[999]" aria-hidden="true">
      <motion.div
        className="absolute rounded-full bg-gradient-to-br from-blue to-violet"
        style={{ x: glowX, y: glowY, translateX: "-50%", translateY: "-50%", filter: "blur(18px)" }}
        animate={{
          width: isHovering ? 90 : 54,
          height: isHovering ? 90 : 54,
          opacity: isVisible ? 0.4 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
      <motion.div
        className="absolute rounded-full border border-mist/40"
        style={{ x: glowX, y: glowY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: isHovering ? 44 : 26,
          height: isHovering ? 44 : 26,
          opacity: isVisible ? (isHovering ? 0.9 : 0.45) : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      />
      <motion.div
        className="absolute rounded-full bg-mist"
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: isHovering ? 5 : 7,
          height: isHovering ? 5 : 7,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
      />
    </div>
  );
}
