"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Wrench } from "@phosphor-icons/react";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { TextReveal } from "@/components/motion/TextReveal";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { ProcessStepItem } from "@/types/site";

interface ProcessSectionProps {
  steps: ProcessStepItem[];
  workshopImageUrl: string;
}

export function ProcessSection({
  steps,
  workshopImageUrl,
}: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".process-step-card");

      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
      });

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (cards.length < 2) return;
          const last = cards[cards.length - 1];
          cards.forEach((card, idx) => {
            if (idx === cards.length - 1) return;
            const depth = cards.length - 1 - idx;
            const inner = card.querySelector<HTMLElement>(".stack-inner");
            const shade = card.querySelector<HTMLElement>(".stack-shade");
            if (!inner || !shade) return;

            gsap
              .timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: cards[idx + 1],
                  start: "top bottom",
                  endTrigger: last,
                  end: () =>
                    `top ${parseFloat(getComputedStyle(last).top) || 156}px`,
                  scrub: 0.45,
                  invalidateOnRefresh: true,
                },
              })
              .to(inner, { scale: 1 - depth * 0.032 }, 0)
              .to(shade, { opacity: Math.min(0.16 * depth, 0.42) }, 0);
          });
        },
      );
    },
    { scope: sectionRef, dependencies: [steps.length], revertOnUpdate: true },
  );

  const currentStep = steps[activeIndex] ?? steps[0];

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-y border-[#eef2f8]/[0.09] bg-[#090c10]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
                <span className="font-mono-tabular text-[#7aa7ff]">04</span>
                <span>Порядок приёмки</span>
              </div>
              <TextReveal
                as="h2"
                text="Прозрачный регламент от заезда до выдачи ключей"
                className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
              />
              <p className="text-[15px] leading-[1.6] text-[#98a4b8]">
                Каждый этап фиксируется в заказ-наряде, чтобы вы точно знали,
                какие работы выполнены и за что платите.
              </p>
            </div>

            <div className="overflow-hidden rounded-[12px] border border-[#eef2f8]/[0.12] bg-[#141b24]">
              <ParallaxMedia className="relative aspect-[4/3] w-full bg-[#0e131a]">
                <Image
                  src={workshopImageUrl}
                  alt="Калибровочный стенд 3D развал-схождения на литом диске автомобиля"
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141b24] via-transparent to-transparent"
                />
              </ParallaxMedia>

              {currentStep && (
                <div className="flex items-center justify-between gap-4 border-t border-[#eef2f8]/[0.09] px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#1c2533] text-[#7aa7ff]">
                      <Wrench size={16} weight="regular" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-[12px] text-[#6c7a90]">
                        Этап {currentStep.step} / 0{steps.length}
                      </div>
                      <div className="truncate text-[14px] font-medium text-[#eef2f8]">
                        {currentStep.title}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular shrink-0 text-[12px] text-[#7aa7ff]">
                    {currentStep.metric}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5 pb-4 lg:col-span-7 lg:space-y-12 lg:pb-14">
            {steps.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <article
                  key={item.step}
                  onMouseEnter={() => setActiveIndex(idx)}
                  style={{ top: `${96 + idx * 18}px`, zIndex: idx + 1 }}
                  className="process-step-card lg:sticky"
                >
                  <div
                    className={`stack-inner relative origin-top overflow-hidden rounded-[12px] border p-6 transition-colors duration-200 sm:p-8 ${
                      isActive
                        ? "border-[#2563eb]/65 bg-[#141b24]"
                        : "border-[#eef2f8]/[0.12] bg-[#0e131a]"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="stack-shade pointer-events-none absolute inset-0 bg-[#090c10] opacity-0"
                    />

                    <div className="relative z-10 space-y-5">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-[34px] leading-none font-medium text-[#7aa7ff] sm:text-[40px]">
                          {item.step}
                        </span>
                        <span className="font-mono-tabular rounded-[6px] border border-[#eef2f8]/[0.12] bg-[#090c10] px-2.5 py-1 text-[12px] text-[#98a4b8]">
                          {item.metric}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="font-display text-[20px] leading-[1.25] font-medium tracking-[-0.015em] text-[#eef2f8] sm:text-[22px]">
                          {item.title}
                        </h3>
                        <p className="max-w-[56ch] text-[14px] leading-[1.65] text-[#98a4b8] sm:text-[15px]">
                          {item.description}
                        </p>
                      </div>

                      <div
                        aria-hidden="true"
                        className="grid grid-cols-4 gap-2 pt-2"
                      >
                        {steps.map((stepDot, dotIdx) => (
                          <span
                            key={stepDot.step}
                            className={`h-[2px] rounded-full transition-colors ${
                              dotIdx <= idx
                                ? "bg-[#2563eb]"
                                : "bg-[#eef2f8]/[0.1]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
