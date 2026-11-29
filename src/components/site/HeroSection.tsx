"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "@phosphor-icons/react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { TextReveal } from "@/components/motion/TextReveal";
import type { HeroSettings } from "@/types/site";

interface HeroSectionProps {
  hero: HeroSettings;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const emptySubscribe = () => () => {};

export function HeroSection({ hero }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [userPaused, setUserPaused] = useState(false);

  const isPaused = (hydrated && Boolean(reduceMotion)) || userPaused;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPaused) {
      video.pause();
      return;
    }
    void video.play().catch(() => null);
  }, [isPaused]);

  const cleanStatus = hero.statusText.replace(/\s*\u00b7\s*/g, ", ");

  return (
    <section className="relative flex min-h-[calc(100dvh-68px)] flex-col justify-between overflow-hidden bg-[#0e131a] pt-14 pb-24 sm:pt-20 sm:pb-10 lg:pt-24">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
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
          className="swiss-grid-bg absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0e131a] via-[#0e131a]/88 to-[#0e131a]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0e131a] via-transparent to-[#0e131a]/65"
        />
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE }}
          className="max-w-[820px] space-y-6"
        >
          <p className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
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
            className="font-display text-[28px] leading-[1.12] font-medium tracking-[-0.025em] text-[#eef2f8] sm:text-[38px] lg:text-[46px]"
          />

          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-[#98a4b8] sm:text-[18px]">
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
              className="inline-flex h-11 items-center rounded-[8px] border border-[#eef2f8]/[0.18] bg-[#141b24]/85 px-5 text-[15px] font-medium text-[#eef2f8] transition-colors duration-150 hover:border-[#eef2f8]/35 hover:bg-[#1c2533] whitespace-nowrap"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto mt-10 w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-3 border-t border-[#eef2f8]/[0.09] pt-4 text-[12px] text-[#6c7a90] sm:flex-row sm:items-center sm:justify-start sm:gap-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="font-mono-tabular text-[#7aa7ff]">00</span>
            <span>Москва, Складочная ул., 1с18</span>
            <span className="font-mono-tabular hidden sm:inline">
              55.8021 N / 37.5906 E
            </span>
          </div>

          <button
            type="button"
            data-testid="hero-video-toggle"
            aria-label={
              isPaused
                ? "Воспроизвести фоновое видео"
                : "Пауза фонового видео"
            }
            onClick={() => setUserPaused((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-[6px] border border-[#eef2f8]/[0.14] bg-[#141b24]/80 px-3 py-1.5 text-[12px] text-[#98a4b8] transition-colors hover:border-[#eef2f8]/30 hover:text-[#eef2f8]"
          >
            {isPaused ? (
              <Play size={13} weight="regular" />
            ) : (
              <Pause size={13} weight="regular" />
            )}
            <span>{isPaused ? "Запуск видео" : "Пауза видео"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
