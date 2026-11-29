"use client";

import { motion } from "motion/react";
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
        <motion.div
          initial={{ opacity: 0.2, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6 lg:col-span-6"
        >
          <div className="space-y-3">
            <TextReveal
              as="h2"
              text={about.title}
              className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edf1f7] sm:text-[34px]"
            />
            <p className="max-w-[52ch] text-[15px] leading-[1.6] text-[#9aa5b8] sm:text-[16px]">
              {about.lead}
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {about.principles.map((principle, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-[15px] leading-[1.55] text-[#edf1f7]"
              >
                <span className="mt-0.5 shrink-0 text-[#7aa7ff]">
                  <ShieldCheck size={18} weight="regular" />
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-6">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0.2, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between border-t border-[#edf1f7]/[0.14] pt-5"
            >
              <span className="text-[13px] text-[#6f7c92]">{stat.label}</span>
              <div className="mt-6 space-y-2">
                <div className="font-mono-tabular text-[32px] leading-none font-medium text-[#edf1f7]">
                  <NumberTicker textValue={stat.value} animateOnView />
                </div>
                <div className="text-[13px] leading-[1.5] text-[#9aa5b8]">
                  {stat.comparison}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
