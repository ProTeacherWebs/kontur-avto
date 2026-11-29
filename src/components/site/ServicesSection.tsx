"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ChatCenteredText, Clock } from "@phosphor-icons/react";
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

export function ServicesSection({ services }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterOption>("Все");

  const filteredServices = useMemo(() => {
    const sorted = [...services].sort((a, b) => a.sortOrder - b.sortOrder);
    if (selectedCategory === "Все") return sorted;
    return sorted.filter((item) => item.category === selectedCategory);
  }, [services, selectedCategory]);

  const hasFeaturedSpan =
    filteredServices.length > 0 && filteredServices[0].featured;
  const gridColumnsClass =
    filteredServices.length === 2 && !hasFeaturedSpan
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="services"
      className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="max-w-[56ch] space-y-3">
        <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edeef0] sm:text-[36px]">
          Услуги и регламентные работы
        </h2>
        <p className="text-[15px] leading-[1.6] text-[#a1a5ae] sm:text-[16px]">
          Базовые ставки включают проверку сопутствующих узлов и фотоотчёт. Точная
          стоимость деталей рассчитывается по VIN до начала ремонта.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Категории услуг"
        className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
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
              className={`relative shrink-0 rounded-[8px] px-4 py-2 text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
                active
                  ? "text-[#edeef0]"
                  : "border border-[#edeef0]/[0.08] bg-[#181a1e] text-[#a1a5ae] hover:bg-[#22252b] hover:text-[#edeef0]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="serviceFilterPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-[8px] border border-[#e05a2b]/60 bg-[#22252b]"
                />
              )}
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>

      <div className={`mt-8 grid gap-5 ${gridColumnsClass}`}>
        {filteredServices.map((service, index) => {
          const isFeaturedCard = index === 0 && service.featured;
          return (
            <motion.article
              layout
              key={service.id}
              initial={{ opacity: 0.25, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: 0.3,
                delay: Math.min(index * 0.03, 0.15),
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`flex flex-col justify-between overflow-hidden rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#edeef0]/[0.18] ${
                isFeaturedCard
                  ? "md:col-span-2 lg:grid lg:grid-cols-12"
                  : "p-6"
              }`}
            >
              {isFeaturedCard ? (
                <>
                  <div className="flex flex-col justify-between p-6 lg:col-span-7">
                    <div className="space-y-3">
                      <span className="font-mono-tabular inline-block text-[12px] text-[#f07a4f]">
                        {service.category}
                      </span>
                      <h3 className="text-[20px] leading-[1.25] font-medium tracking-[-0.01em] text-[#edeef0]">
                        {service.title}
                      </h3>
                      <p className="text-[14px] leading-[1.6] text-[#a1a5ae]">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#edeef0]/[0.08] pt-4">
                      <div className="flex items-center gap-4">
                        <span className="font-mono-tabular text-[18px] font-medium text-[#edeef0]">
                          {formatPrice(service.priceFrom)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-[#7c818d]">
                          <Clock size={15} weight="regular" />
                          <span className="tabular-nums">{service.duration}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          dispatchAskAssistant(
                            `Сколько стоит и как проходит «${service.title}»?`,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3.5 py-2 text-[13px] font-medium text-[#edeef0] transition-colors duration-150 hover:border-[#e05a2b]/60 hover:bg-[#2a2e36] whitespace-nowrap"
                      >
                        <ChatCenteredText size={16} weight="regular" />
                        <span>Уточнить у мастера</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative min-h-[220px] bg-[#121316] lg:col-span-5 lg:min-h-full">
                    <Image
                      src="/images/diagnostics-engine.jpg"
                      alt="Моторный отсек автомобиля с динамометрическим ключом и диагностическим зондом"
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#181a1e] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#181a1e] lg:via-[#181a1e]/25 lg:to-transparent"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-3">
                    <span className="font-mono-tabular inline-block text-[12px] text-[#7c818d]">
                      {service.category}
                    </span>
                    <h3 className="text-[18px] leading-[1.3] font-medium tracking-[-0.01em] text-[#edeef0]">
                      {service.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-[#a1a5ae]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4 border-t border-[#edeef0]/[0.08] pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[17px] font-medium text-[#edeef0]">
                        {formatPrice(service.priceFrom)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-[#7c818d]">
                        <Clock size={15} weight="regular" />
                        <span className="tabular-nums">{service.duration}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        dispatchAskAssistant(
                          `Сколько стоит и как проходит «${service.title}»?`,
                        )
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#edeef0]/[0.1] bg-[#22252b] px-3.5 py-2 text-[13px] font-medium text-[#edeef0] transition-colors duration-150 hover:border-[#e05a2b]/60 hover:bg-[#2a2e36]"
                    >
                      <ChatCenteredText size={16} weight="regular" />
                      <span>Уточнить у мастера</span>
                    </button>
                  </div>
                </>
              )}
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
