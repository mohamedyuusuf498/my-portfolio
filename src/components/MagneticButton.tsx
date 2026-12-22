import { useRef } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  strength?: number;
}

export default function MagneticButton({
  children,
  href = "#",
  onClick,
  className = "",
  strength = 0.35,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const isFine = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const active = isFine && !reducedMotion;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const handleMouseMove = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      data-cursor-hover
      className={className}
    >
      {children}
    </motion.a>
  );
}
