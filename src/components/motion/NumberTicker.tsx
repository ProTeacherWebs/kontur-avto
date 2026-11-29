"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

interface NumberTickerProps {
  value?: number;
  textValue?: string;
  className?: string;
  animateOnView?: boolean;
}

interface ParsedMetric {
  prefix: string;
  num: number;
  decimals: number;
  useSpaces: boolean;
  suffix: string;
}

function parseMetricString(raw: string): ParsedMetric | null {
  const match = raw.match(
    /^([^\d]*?)(\d+(?:[\s\u00a0]\d+)*(?:[.,]\d+)?)(.*)$/,
  );
  if (!match) return null;

  const [, prefix, numberPart, suffix] = match;
  const trimmed = numberPart.trim();
  const hasSpaces = /[\s\u00a0]/.test(trimmed);
  const decimalMatch = trimmed.match(/[.,](\d+)$/);
  const decimals = decimalMatch ? decimalMatch[1].length : 0;
  const normalized = trimmed.replace(/[\s\u00a0]/g, "").replace(",", ".");
  const parsed = Number.parseFloat(normalized);

  if (!Number.isFinite(parsed)) return null;
  return {
    prefix,
    num: parsed,
    decimals,
    useSpaces: hasSpaces || parsed >= 1000,
    suffix,
  };
}

function formatNumeric(
  n: number,
  decimals: number,
  useSpaces: boolean
): string {
  const fixed = decimals > 0 ? n.toFixed(decimals) : Math.round(n).toString();
  const [intPart, decPart] = fixed.split(".");
  const grouped = useSpaces
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
    : intPart;
  return decPart ? `${grouped}.${decPart}` : grouped;
}

export function NumberTicker({
  value,
  textValue,
  className = "",
  animateOnView = false,
}: NumberTickerProps) {
  const prefersReducedMotion = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(spanRef, { once: true, amount: 0.25 });
  const hasAnimatedOnViewRef = useRef(false);

  const parsed = textValue !== undefined ? parseMetricString(textValue) : null;
  const target = value ?? parsed?.num ?? 0;
  const decimals = parsed?.decimals ?? 0;
  const useSpaces = value !== undefined ? true : (parsed?.useSpaces ?? false);
  const prefix = parsed?.prefix ?? "";
  const suffix = parsed?.suffix ?? "";

  const motionValue = useMotionValue(target);
  const display = useTransform(motionValue, (latest) => {
    return `${prefix}${formatNumeric(latest, decimals, useSpaces)}${suffix}`;
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.set(target);
      return;
    }

    if (animateOnView) {
      if (!isInView || hasAnimatedOnViewRef.current) return;
      hasAnimatedOnViewRef.current = true;
      const startVal = target > 10 ? target * 0.45 : 0;
      motionValue.set(startVal);
      const controls = animate(motionValue, target, {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1],
      });
      return () => controls.stop();
    }

    const controls = animate(motionValue, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [animateOnView, isInView, motionValue, prefersReducedMotion, target]);

  if (value === undefined && !parsed) {
    return <span className={`tabular-nums ${className}`}>{textValue}</span>;
  }

  return (
    <motion.span ref={spanRef} className={`tabular-nums ${className}`}>
      {display}
    </motion.span>
  );
}
