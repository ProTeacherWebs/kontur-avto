"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight } from "@phosphor-icons/react";
import type { HeroSettings } from "@/types/site";

interface HeroSectionProps {
  hero: HeroSettings;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section className="relative flex min-h-[calc(100dvh-68px)] items-center overflow-hidden bg-[#121316] pt-12 pb-16 sm:pt-16 lg:pt-20 lg:pb-24">
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={hero.imageUrl}
          alt="Сервисный бокс Контур Авто с автомобилем на подъёмнике"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#121316] via-[#121316]/88 to-[#121316]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#121316] via-transparent to-[#121316]/65"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
          className="max-w-[680px] space-y-6"
        >
          <div className="inline-flex items-center gap-2.5 rounded-[8px] border border-[#edeef0]/[0.08] bg-[#181a1e]/80 px-3 py-1.5 text-[13px] text-[#a1a5ae]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#4cc38a]"
            />
            <span>{hero.statusText}</span>
          </div>

          <h1 className="text-[34px] leading-[1.08] font-medium tracking-[-0.025em] text-[#edeef0] sm:text-[44px] lg:text-[52px]">
            {hero.headline}
          </h1>

          <p className="max-w-[46ch] text-[16px] leading-[1.6] text-[#a1a5ae] sm:text-[18px]">
            {hero.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#booking"
              className="inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#e05a2b] px-5 text-[15px] font-medium text-[#0d0e10] transition-colors duration-150 hover:bg-[#ea683a] active:scale-[0.98] whitespace-nowrap"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight size={16} weight="regular" />
            </a>
            <a
              href="#services"
              className="inline-flex h-11 items-center rounded-[8px] border border-[#edeef0]/[0.12] bg-[#181a1e]/90 px-5 text-[15px] font-medium text-[#edeef0] transition-colors duration-150 hover:bg-[#22252b] active:scale-[0.98] whitespace-nowrap"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
