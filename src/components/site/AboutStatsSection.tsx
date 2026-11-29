"use client";

import { ShieldCheck } from "@phosphor-icons/react";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { TextReveal } from "@/components/motion/TextReveal";
import type { AboutSettings, StatItem } from "@/types/site";

interface AboutStatsSectionProps {
  about: AboutSettings;
  stats: StatItem[];
}

export function AboutStatsSection({ about, stats }: AboutStatsSectionProps) {
  return (
    <section
      id="about"
      className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
              <span className="font-mono-tabular text-[#7aa7ff]">05</span>
              <span>Инженерный стандарт</span>
            </div>
            <TextReveal
              as="h2"
              text={about.title}
              className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
            />
            <p className="max-w-[52ch] text-[15px] leading-[1.6] text-[#98a4b8] sm:text-[16px]">
              {about.lead}
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {about.principles.map((principle, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-[15px] leading-[1.55] text-[#eef2f8]"
              >
                <span className="mt-0.5 shrink-0 text-[#7aa7ff]">
                  <ShieldCheck size={18} weight="regular" />
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-6">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="flex flex-col justify-between border-t border-[#eef2f8]/[0.16] pt-5"
            >
              <span className="text-[13px] text-[#6c7a90]">{stat.label}</span>
              <div className="mt-6 space-y-2">
                <div className="font-mono-tabular text-[38px] leading-none font-medium tracking-[-0.03em] text-[#eef2f8] sm:text-[42px]">
                  <NumberTicker textValue={stat.value} animateOnView />
                </div>
                <div className="text-[13px] leading-[1.5] text-[#98a4b8]">
                  {stat.comparison}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
