"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ChatCenteredText, Clock } from "@phosphor-icons/react";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { TextReveal } from "@/components/motion/TextReveal";
import { FINE_POINTER, gsap, REDUCED_MOTION, useGSAP } from "@/lib/gsap";
import { dispatchAskAssistant } from "@/lib/assistant-events";
import type { ServiceCategory, ServiceItem } from "@/types/site";

interface ServicesSectionProps {
  services: ServiceItem[];
}

type FilterOption = "Все" | ServiceCategory;

const CATEGORIES: FilterOption[] = [
  "Все",
  "Регламентное ТО",
  "Диагностика",
  "Двигатель и КПП",
  "Ходовая и тормоза",
];

function formatPrice(amount: number): string {
  return `от ${new Intl.NumberFormat("ru-RU").format(amount)} ₽`;
}

function getCategoryPreviewImage(category: ServiceCategory): {
  src: string;
  alt: string;
} {
  if (category === "Ходовая и тормоза") {
    return {
      src: "/images/alignment-stand.jpg",
      alt: "Стенд 3D развал-схождения на колесе автомобиля",
    };
  }
  if (category === "Регламентное ТО") {
    return {
      src: "/images/hero-bay.jpg",
      alt: "Сервисный пост планового технического обслуживания",
    };
  }
  return {
    src: "/images/diagnostics-engine.jpg",
    alt: "Диагностика двигателя дилерским оборудованием",
  };
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterOption>("Все");
  const [hoveredCategory, setHoveredCategory] =
    useState<ServiceCategory | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const filteredServices = useMemo(() => {
    const sorted = [...services].sort((a, b) => a.sortOrder - b.sortOrder);
    if (selectedCategory === "Все") return sorted;
    return sorted.filter((item) => item.category === selectedCategory);
  }, [services, selectedCategory]);

  const featuredService =
    filteredServices.length > 0 && filteredServices[0].featured
      ? filteredServices[0]
      : null;
  const ledgerServices = featuredService
    ? filteredServices.slice(1)
    : filteredServices;

  const activePreview = useMemo(
    () =>
      hoveredCategory ? getCategoryPreviewImage(hoveredCategory) : null,
    [hoveredCategory],
  );

  useGSAP(
    () => {
      if (typeof window === "undefined") return;
      if (
        !window.matchMedia(FINE_POINTER).matches ||
        window.matchMedia(REDUCED_MOTION).matches
      ) {
        return;
      }

      const el = previewRef.current;
      if (!el) return;

      gsap.set(el, { xPercent: 12, yPercent: -52 });
      const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
      const rTo = gsap.quickTo(el, "rotation", {
        duration: 0.4,
        ease: "power3",
      });

      let lastX = 0;
      const onPointerMove = (event: PointerEvent) => {
        xTo(event.clientX);
        yTo(event.clientY);
        rTo(gsap.utils.clamp(-5, 5, (event.clientX - lastX) * 0.28));
        lastX = event.clientX;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      return () => {
        window.removeEventListener("pointermove", onPointerMove);
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-30 hidden h-[142px] w-[224px] overflow-hidden rounded-[10px] border border-[#eef2f8]/[0.18] bg-[#090c10] shadow-[0_20px_50px_rgba(0,0,0,0.62)] transition-[opacity,transform] duration-200 lg:block ${
          activePreview
            ? "scale-100 opacity-100"
            : "scale-95 opacity-0"
        }`}
      >
        <Image
          src={activePreview?.src ?? "/images/diagnostics-engine.jpg"}
          alt=""
          fill
          loading="eager"
          sizes="224px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c10]/70 via-transparent to-transparent" />
      </div>

      <div className="max-w-[60ch] space-y-3">
        <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
          <span className="font-mono-tabular text-[#7aa7ff]">01</span>
          <span>Регламент и ставки</span>
        </div>
        <TextReveal
          as="h2"
          text="Услуги и регламентные работы"
          className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
        />
        <p className="text-[15px] leading-[1.6] text-[#98a4b8] sm:text-[16px]">
          Базовые ставки включают проверку сопутствующих узлов и фотоотчёт. Точная
          стоимость деталей рассчитывается по VIN до начала ремонта.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Категории услуг"
        className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#eef2f8]/[0.09]"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`relative shrink-0 pb-3.5 text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
                active
                  ? "text-[#eef2f8]"
                  : "text-[#6c7a90] hover:text-[#98a4b8]"
              }`}
            >
              <span>{category}</span>
              {active && (
                <motion.span
                  layoutId="serviceFilterLine"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#2563eb]"
                />
              )}
            </button>
          );
        })}
      </div>

      {featuredService && (
        <motion.article
          layout
          key={featuredService.id}
          className="mt-8"
        >
          <SpotlightSurface className="rounded-[12px] border border-[#eef2f8]/[0.1] bg-[#141b24]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-[13px] font-medium">
                    <span className="font-mono-tabular text-[#6c7a90]">01</span>
                    <span className="text-[#7aa7ff]">
                      {featuredService.category}
                    </span>
                  </div>
                  <h3 className="font-display text-[20px] leading-[1.25] font-medium tracking-[-0.015em] text-[#eef2f8] sm:text-[24px]">
                    {featuredService.title}
                  </h3>
                  <p className="max-w-[52ch] text-[14px] leading-[1.6] text-[#98a4b8] sm:text-[15px]">
                    {featuredService.description}
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#eef2f8]/[0.09] pt-5">
                  <div className="flex items-center gap-5">
                    <span className="font-mono-tabular text-[19px] font-medium text-[#eef2f8]">
                      {formatPrice(featuredService.priceFrom)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[13px] text-[#6c7a90]">
                      <Clock size={15} weight="regular" />
                      <span>{featuredService.duration}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      dispatchAskAssistant(
                        `Сколько стоит и как проходит «${featuredService.title}»?`,
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-[8px] border border-[#eef2f8]/[0.16] bg-[#1c2533] px-4 py-2 text-[13px] font-medium text-[#eef2f8] transition-colors duration-150 hover:border-[#2563eb] hover:bg-[#2563eb] hover:text-white whitespace-nowrap"
                  >
                    <ChatCenteredText size={16} weight="regular" />
                    <span>Уточнить у мастера</span>
                  </button>
                </div>
              </div>

              <ParallaxMedia className="relative min-h-[240px] bg-[#090c10] lg:col-span-5 lg:min-h-[300px]">
                <Image
                  src="/images/diagnostics-engine.jpg"
                  alt="Моторный отсек автомобиля с динамометрическим ключом и диагностическим зондом"
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141b24] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#141b24] lg:via-[#141b24]/25 lg:to-transparent"
                />
              </ParallaxMedia>
            </div>
          </SpotlightSurface>
        </motion.article>
      )}

      {ledgerServices.length > 0 && (
        <div
          onMouseLeave={() => setHoveredCategory(null)}
          className="mt-8 divide-y divide-[#eef2f8]/[0.09] border-y border-[#eef2f8]/[0.09]"
        >
          {ledgerServices.map((service, index) => {
            const rowIndex = String(
              index + (featuredService ? 2 : 1),
            ).padStart(2, "0");
            return (
              <motion.article
                layout
                key={service.id}
                onMouseEnter={() => setHoveredCategory(service.category)}
                className="grid grid-cols-1 items-center gap-4 px-2 py-6 transition-colors duration-150 hover:bg-[#141b24]/75 sm:px-4 lg:grid-cols-12 lg:gap-6"
              >
                <div className="flex items-center gap-3 lg:col-span-3">
                  <span className="font-mono-tabular text-[12px] text-[#6c7a90]">
                    {rowIndex}
                  </span>
                  <span className="text-[13px] font-medium text-[#7aa7ff]">
                    {service.category}
                  </span>
                </div>

                <div className="space-y-1.5 lg:col-span-5">
                  <h3 className="text-[17px] leading-[1.35] font-medium tracking-[-0.01em] text-[#eef2f8]">
                    {service.title}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-[#98a4b8]">
                    {service.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 lg:col-span-2 lg:flex-col lg:items-end lg:gap-1">
                  <span className="font-mono-tabular text-[17px] font-medium text-[#eef2f8] whitespace-nowrap">
                    {formatPrice(service.priceFrom)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[13px] text-[#6c7a90] whitespace-nowrap">
                    <Clock size={14} weight="regular" />
                    <span>{service.duration}</span>
                  </span>
                </div>

                <div className="lg:col-span-2 lg:flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAskAssistant(
                        `Сколько стоит и как проходит «${service.title}»?`,
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-[8px] border border-[#eef2f8]/[0.14] px-3.5 py-2 text-[13px] font-medium text-[#eef2f8] transition-colors duration-150 hover:border-[#2563eb] hover:bg-[#1c2533] whitespace-nowrap"
                  >
                    <ChatCenteredText size={15} weight="regular" />
                    <span>Уточнить у мастера</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
