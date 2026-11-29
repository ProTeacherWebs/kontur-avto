"use client";

import { useRef, useSyncExternalStore } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

const emptySubscribe = () => () => {};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
  dataTestId?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = "",
  href,
  onClick,
  type = "button",
  disabled = false,
  ariaLabel,
  dataTestId,
  strength = 4,
}: MagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const reduced = hydrated && Boolean(prefersReducedMotion);
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (
      reduced ||
      disabled ||
      event.pointerType === "touch" ||
      !ref.current
    ) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * strength * 2);
    rawY.set(ny * strength * 2);
  }

  function handlePointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={reduced ? undefined : { x, y }}
      whileTap={reduced || disabled ? undefined : { scale: 0.985 }}
      className="inline-flex"
    >
      {href ? (
        <a
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          data-testid={dataTestId}
          className={className}
        >
          {children}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          onClick={onClick}
          aria-label={ariaLabel}
          data-testid={dataTestId}
          className={className}
        >
          {children}
        </button>
      )}
    </motion.div>
  );
}
