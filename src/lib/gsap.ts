"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

export const EASE = {
  out: "expo.out",
  inOut: "power3.inOut",
  scrub: "none",
} as const;

export const DUR = {
  fast: 0.28,
  base: 0.68,
  slow: 1.05,
} as const;

export const STAGGER = {
  tight: 0.035,
  base: 0.065,
  loose: 0.12,
} as const;

export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: EASE.out, duration: DUR.base });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, useGSAP };
