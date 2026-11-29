"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

interface SpotlightSurfaceProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  dataTestId?: string;
  id?: string;
}

export function SpotlightSurface({
  children,
  className = "",
  spotlightColor = "rgba(59, 130, 246, 0.12)",
  dataTestId,
  id,
}: SpotlightSurfaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-320);
  const mouseY = useMotionValue(-320);

  const background = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 72%)`;

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  function handlePointerLeave() {
    mouseX.set(-320);
    mouseY.set(-320);
  }

  return (
    <div
      ref={surfaceRef}
      id={id}
      data-testid={dataTestId}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group/spotlight relative overflow-hidden ${className}`}
    >
      {!prefersReducedMotion ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
          style={{ background }}
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
