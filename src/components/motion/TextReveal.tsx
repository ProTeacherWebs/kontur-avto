"use client";

import { Fragment, useRef, useSyncExternalStore } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type TextRevealTag = "h1" | "h2" | "h3" | "p" | "span";

interface TextRevealProps {
  text: string;
  as?: TextRevealTag;
  className?: string;
  delay?: number;
  stagger?: number;
  triggerOnMount?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const emptySubscribe = () => () => {};

export function TextReveal({
  text,
  as = "h2",
  className = "",
  delay = 0,
  stagger = 0.025,
  triggerOnMount = false,
}: TextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const triggerRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(triggerRef, { once: true, amount: "some" });
  const words = text.trim().split(/\s+/);
  const Tag = as;

  if (words.length === 0) {
    return <Tag className={className}>{text}</Tag>;
  }

  const reduced = hydrated && Boolean(prefersReducedMotion);
  const shouldReveal = triggerOnMount || isInView || reduced;
  const hiddenState = triggerOnMount
    ? { opacity: 0, y: "100%" }
    : { opacity: 0.12, y: "65%" };

  return (
    <Tag className={className} aria-label={text}>
      <span ref={triggerRef} className="inline" aria-hidden="true">
        {words.map((word, idx) => (
          <Fragment key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
              <motion.span
                className="inline-block"
                initial={hiddenState}
                animate={shouldReveal ? { opacity: 1, y: "0%" } : hiddenState}
                transition={{
                  duration: reduced ? 0 : 0.48,
                  delay: reduced ? 0 : delay + idx * stagger,
                  ease: EASE,
                }}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
