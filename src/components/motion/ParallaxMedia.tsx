"use client";

import { useRef, useSyncExternalStore } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

interface ParallaxMediaProps {
  children: React.ReactNode;
  className?: string;
  offsetPx?: number;
}

const emptySubscribe = () => () => {};

export function ParallaxMedia({
  children,
  className = "",
  offsetPx = 22,
}: ParallaxMediaProps) {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offsetPx, offsetPx]);
  const reduced = hydrated && Boolean(prefersReducedMotion);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        style={reduced ? undefined : { y }}
        className="h-full w-full scale-[1.06]"
      >
        {children}
      </motion.div>
    </div>
  );
}
