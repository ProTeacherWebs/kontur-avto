"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { ShieldCheck } from "@phosphor-icons/react";
import type { AboutSettings, StatItem } from "@/types/site";

interface AboutStatsSectionProps {
  about: AboutSettings;
  stats: StatItem[];
}

function AnimatedMetricValue({ value }: { value: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduceMotion) return;

    const match = /^(\D*)(\d+(?:\s\d+)*)(\D*)$/.exec(value.trim());
    if (!match) return;

    const [, prefix, rawDigits, suffix] = match;
    const hasSpaceGrouping = rawDigits.includes(" ");
    const target = Number(rawDigits.replace(/\s+/g, ""));
    if (!Number.isFinite(target) || target <= 0) return;

    const startVal = Math.max(1, Math.round(target * 0.45));
    const controls = animate(startVal, target, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        const formatted = hasSpaceGrouping
          ? new Intl.NumberFormat("ru-RU").format(rounded)
          : String(rounded);
        setDisplay(`${prefix}${formatted}${suffix}`);
      },
    });

    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return (
    <div
      ref={ref}
      className="font-mono-tabular text-[30px] leading-none font-medium text-[#edeef0]"
    >
      {display}
    </div>
  );
}

export function AboutStatsSection({ about, stats }: AboutStatsSectionProps) {
  return (
    <section
      id="about"
      className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-start">
        <motion.div
          initial={{ opacity: 0.2, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6 lg:col-span-6"
        >
          <div className="space-y-3">
            <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edeef0] sm:text-[36px]">
              {about.title}
            </h2>
            <p className="max-w-[52ch] text-[15px] leading-[1.6] text-[#a1a5ae] sm:text-[16px]">
              {about.lead}
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {about.principles.map((principle, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-[15px] leading-[1.55] text-[#edeef0]"
              >
                <span className="mt-0.5 shrink-0 text-[#f07a4f]">
                  <ShieldCheck size={18} weight="regular" />
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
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
              className="flex flex-col justify-between rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6"
            >
              <span className="text-[13px] text-[#7c818d]">{stat.label}</span>
              <div className="mt-6 space-y-1.5">
                <AnimatedMetricValue value={stat.value} />
                <div className="text-[13px] text-[#a1a5ae]">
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
