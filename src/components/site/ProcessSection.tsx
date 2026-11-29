"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { Wrench } from "@phosphor-icons/react";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { TextReveal } from "@/components/motion/TextReveal";
import type { ProcessStepItem } from "@/types/site";

interface ProcessSectionProps {
  steps: ProcessStepItem[];
  workshopImageUrl: string;
}

gsap.registerPlugin(ScrollTrigger);

export function ProcessSection({
  steps,
  workshopImageUrl,
}: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const stepCards = gsap.utils.toArray<HTMLElement>(".process-step-card");

      if (railRef.current && stepCards.length > 0) {
        gsap.fromTo(
          railRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 65%",
              end: "bottom 75%",
              scrub: true,
            },
          },
        );
      }

      stepCards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });

        gsap.fromTo(
          card,
          { opacity: 0.72, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reduceMotion, steps.length]);

  const currentStep = steps[activeIndex] ?? steps[0];

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-y border-[#edf1f7]/[0.08] bg-[#0b0e13]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-3">
              <TextReveal
                as="h2"
                text="Прозрачный регламент от заезда до выдачи ключей"
                className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edf1f7] sm:text-[34px]"
              />
              <p className="text-[15px] leading-[1.6] text-[#9aa5b8]">
                Каждый этап фиксируется в заказ-наряде, чтобы вы точно знали,
                какие работы выполнены и за что платите.
              </p>
            </div>

            <div className="overflow-hidden rounded-[12px] border border-[#edf1f7]/[0.1] bg-[#161c26]">
              <ParallaxMedia className="relative aspect-[4/3] w-full bg-[#10141b]">
                <Image
                  src={workshopImageUrl}
                  alt="Калибровочный стенд 3D развал-схождения на литом диске автомобиля"
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#161c26] via-transparent to-transparent"
                />
              </ParallaxMedia>

              {currentStep && (
                <div className="flex items-center justify-between gap-4 border-t border-[#edf1f7]/[0.08] px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#1f2735] text-[#7aa7ff]">
                      <Wrench size={16} weight="regular" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-[12px] text-[#6f7c92]">
                        Этап {currentStep.step}
                      </div>
                      <div className="truncate text-[14px] font-medium text-[#edf1f7]">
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

          <div className="relative pl-6 sm:pl-8 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-1.5 w-px bg-[#edf1f7]/[0.08]"
            />
            <div
              ref={railRef}
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-1.5 w-px origin-top bg-[#2563eb]"
            />

            <div className="divide-y divide-[#edf1f7]/[0.08] border-y border-[#edf1f7]/[0.08]">
              {steps.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={item.step}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`process-step-card relative px-3 py-6 transition-colors duration-200 sm:px-5 ${
                      isActive ? "bg-[#161c26]/70" : "bg-transparent"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute top-7 -left-[25px] h-2.5 w-2.5 rounded-full border transition-colors duration-200 sm:-left-[33px] ${
                        isActive
                          ? "border-[#2563eb] bg-[#2563eb]"
                          : "border-[#edf1f7]/[0.24] bg-[#0b0e13]"
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[13px] text-[#7aa7ff]">
                        {item.step}
                      </span>
                      <span className="font-mono-tabular text-[12px] text-[#6f7c92]">
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[19px] font-medium tracking-[-0.015em] text-[#edf1f7]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#9aa5b8]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
