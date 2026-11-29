"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { TextReveal } from "@/components/motion/TextReveal";
import type { HeroSettings } from "@/types/site";

interface HeroSectionProps {
  hero: HeroSettings;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ hero }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reduceMotion) {
      video.pause();
      return;
    }
    void video.play().catch(() => null);
  }, [reduceMotion]);

  const cleanStatus = hero.statusText.replace(/\s*\u00b7\s*/g, ", ");

  return (
    <section className="relative flex min-h-[calc(100dvh-68px)] items-center overflow-hidden bg-[#10141b] pt-12 pb-16 sm:pt-16 lg:pt-20 lg:pb-24">
      <div className="pointer-events-none absolute inset-0">
        <video
          ref={videoRef}
          data-testid="hero-video"
          src="/videos/hero-workshop.webm"
          poster={hero.imageUrl}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="auto"
          aria-hidden="true"
          className="h-full w-full select-none object-cover object-[72%_center] opacity-85 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#10141b] via-[#10141b]/88 to-[#10141b]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#10141b] via-transparent to-[#10141b]/65"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="max-w-[780px] space-y-6"
        >
          <p className="flex items-center gap-3 text-[13px] font-medium text-[#9aa5b8]">
            <span
              aria-hidden="true"
              className="inline-block h-[2px] w-5 bg-[#2563eb]"
            />
            <span>{cleanStatus}</span>
          </p>

          <TextReveal
            as="h1"
            text={hero.headline}
            triggerOnMount
            className="font-display text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edf1f7] sm:text-[36px] lg:text-[42px]"
          />

          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-[#9aa5b8] sm:text-[18px]">
            {hero.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <MagneticButton
              href="#booking"
              className="inline-flex h-11 items-center rounded-[8px] bg-[#2563eb] px-6 text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[#3b82f6] whitespace-nowrap"
            >
              {hero.primaryCta}
            </MagneticButton>
            <a
              href="#services"
              className="inline-flex h-11 items-center rounded-[8px] border border-[#edf1f7]/[0.16] bg-[#161c26]/80 px-5 text-[15px] font-medium text-[#edf1f7] transition-colors duration-150 hover:border-[#edf1f7]/30 hover:bg-[#1f2735] whitespace-nowrap"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
