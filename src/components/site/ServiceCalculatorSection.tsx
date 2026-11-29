"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Calculator,
  CalendarCheck,
  ChatCenteredText,
  Check,
  Clock,
} from "@phosphor-icons/react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { TextReveal } from "@/components/motion/TextReveal";
import { SERVICED_BRANDS } from "@/data/default-content";
import {
  SELECT_BRAND_EVENT,
  dispatchAskAssistant,
  dispatchPrefillBooking,
  type SelectBrandPayload,
} from "@/lib/assistant-events";

interface CalcOperation {
  id: string;
  title: string;
  price: number;
  minutes: number;
}

const BRAND_MULTIPLIERS: Record<string, number> = {
  BMW: 1.1,
  "Mercedes-Benz": 1.12,
  Audi: 1.08,
  Porsche: 1.25,
  Volvo: 1.05,
  Lexus: 1.05,
  Volkswagen: 0.95,
  Toyota: 0.92,
};

const OPERATIONS: CalcOperation[] = [
  {
    id: "base-to",
    title: "Регламентное ТО (масло и 3 фильтра)",
    price: 6500,
    minutes: 60,
  },
  {
    id: "diag",
    title: "Компьютерная диагностика и эндоскопия",
    price: 4500,
    minutes: 90,
  },
  {
    id: "brakes",
    title: "Обслуживание тормозных механизмов",
    price: 5900,
    minutes: 90,
  },
  {
    id: "atf",
    title: "Замена трансмиссионной жидкости АКПП",
    price: 11800,
    minutes: 150,
  },
  {
    id: "alignment",
    title: "3D развал-схождение и калибровка",
    price: 4200,
    minutes: 50,
  },
  {
    id: "turbo",
    title: "Опрессовка впуска и охлаждения",
    price: 3800,
    minutes: 60,
  },
];

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} мин`;
  if (mins === 0) return `${hours} ч`;
  return `${hours} ч ${mins} мин`;
}

function getMileageNote(mileage: number): string {
  if (mileage <= 30000) return "Плановый контроль расходников и жидкостей";
  if (mileage <= 75000) return "Рекомендуется проверка тормозов и трансмиссии";
  if (mileage <= 120000) return "Расширенная инспекция приводных узлов и ГРМ";
  return "Комплексный регламент с эндоскопией и проверкой подвески";
}

export function ServiceCalculatorSection() {
  const [selectedBrand, setSelectedBrand] = useState<string>("BMW");
  const [mileage, setMileage] = useState<number>(60000);
  const [selectedOps, setSelectedOps] = useState<string[]>(["base-to", "diag"]);

  useEffect(() => {
    const onSelectBrand = (event: Event) => {
      const custom = event as CustomEvent<SelectBrandPayload>;
      if (custom.detail?.brand) {
        setSelectedBrand(custom.detail.brand);
      }
    };
    window.addEventListener(SELECT_BRAND_EVENT, onSelectBrand);
    return () => window.removeEventListener(SELECT_BRAND_EVENT, onSelectBrand);
  }, []);

  function toggleOperation(id: string) {
    setSelectedOps((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  }

  const calculation = useMemo(() => {
    const multiplier = BRAND_MULTIPLIERS[selectedBrand] ?? 1;
    const activeOps = OPERATIONS.filter((op) => selectedOps.includes(op.id));
    const subtotal = activeOps.reduce(
      (sum, op) => sum + Math.round((op.price * multiplier) / 100) * 100,
      0,
    );
    const totalMinutes = activeOps.reduce((sum, op) => sum + op.minutes, 0);
    const hasPackageDiscount = activeOps.length >= 3;
    const discountAmount = hasPackageDiscount
      ? Math.round((subtotal * 0.07) / 100) * 100
      : 0;
    const total = subtotal - discountAmount;

    return {
      activeOps,
      subtotal,
      discountAmount,
      total,
      totalMinutes,
      hasPackageDiscount,
    };
  }, [selectedBrand, selectedOps]);

  function handlePrefillBooking() {
    const titles = calculation.activeOps.map((op) => op.title).join(", ");
    const formattedTotal = new Intl.NumberFormat("ru-RU").format(
      calculation.total,
    );
    const formattedMileage = new Intl.NumberFormat("ru-RU").format(mileage);
    dispatchPrefillBooking({
      carModel: `${selectedBrand} (${formattedMileage} км)`,
      comment: `Предварительный расчёт: ${titles}. Ориентир ${formattedTotal} ₽`,
      serviceName: calculation.activeOps[0]?.title,
    });
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleAskAssistant() {
    const titles = calculation.activeOps.map((op) => op.title).join(", ");
    const formattedTotal = new Intl.NumberFormat("ru-RU").format(
      calculation.total,
    );
    const formattedMileage = new Intl.NumberFormat("ru-RU").format(mileage);
    dispatchAskAssistant(
      `Рассчитал работы для ${selectedBrand} с пробегом ${formattedMileage} км: ${titles} (итого ${formattedTotal} ₽). Что уточнить перед визитом?`,
    );
  }

  return (
    <section
      id="calculator"
      className="border-t border-[#eef2f8]/[0.09] bg-[#090c10]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-[60ch] space-y-3">
          <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
            <span className="font-mono-tabular text-[#7aa7ff]">02</span>
            <span>Расчёт по нормочасам</span>
          </div>
          <TextReveal
            as="h2"
            text="Калькулятор стоимости ТО и работ"
            className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
          />
          <p className="text-[15px] leading-[1.6] text-[#98a4b8] sm:text-[16px]">
            Выберите марку, пробег и перечень операций. При выборе трёх и более
            позиций действует комплексная скидка 7% на работы.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-7">
            <div className="space-y-3">
              <div className="text-[13px] font-medium text-[#98a4b8]">
                Марка автомобиля
              </div>
              <div className="grid grid-cols-2 gap-1.5 border border-[#eef2f8]/[0.08] bg-[#0e131a] p-1.5 sm:grid-cols-4">
                {SERVICED_BRANDS.map((brand) => {
                  const active = selectedBrand === brand.name;
                  return (
                    <button
                      key={brand.name}
                      type="button"
                      data-testid={`calc-brand-${brand.name}`}
                      onClick={() => setSelectedBrand(brand.name)}
                      className={`relative rounded-[6px] px-3 py-2 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap ${
                        active
                          ? "text-[#eef2f8]"
                          : "text-[#98a4b8] hover:text-[#eef2f8]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="calcBrandActive"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-[6px] border border-[#2563eb]/70 bg-[#1c2533]"
                        />
                      )}
                      <span className="relative z-10">{brand.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-y border-[#eef2f8]/[0.08] py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="calc-mileage-range"
                  className="text-[13px] font-medium text-[#eef2f8]"
                >
                  Текущий пробег
                </label>
                <span className="font-mono-tabular text-[15px] font-medium text-[#7aa7ff]">
                  <NumberTicker value={mileage} /> км
                </span>
              </div>
              <input
                id="calc-mileage-range"
                data-testid="calc-mileage-slider"
                type="range"
                min={15000}
                max={180000}
                step={15000}
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1c2533] accent-[#2563eb]"
              />
              <div className="flex items-center justify-between gap-3 text-[12px] text-[#6c7a90]">
                <span className="font-mono-tabular shrink-0">15 000 км</span>
                <span className="text-center text-[#98a4b8]">
                  {getMileageNote(mileage)}
                </span>
                <span className="font-mono-tabular shrink-0">180 000 км</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-[13px] font-medium text-[#98a4b8]">
                Необходимые работы
              </div>
              <div className="divide-y divide-[#eef2f8]/[0.08] border-y border-[#eef2f8]/[0.08]">
                {OPERATIONS.map((op) => {
                  const checked = selectedOps.includes(op.id);
                  return (
                    <button
                      key={op.id}
                      type="button"
                      data-testid={`calc-op-${op.id}`}
                      aria-pressed={checked}
                      onClick={() => toggleOperation(op.id)}
                      className={`flex w-full items-center justify-between gap-4 border-l-2 px-3 py-4 text-left transition-colors duration-150 ${
                        checked
                          ? "border-l-[#2563eb] bg-[#141b24]/85"
                          : "border-l-transparent hover:bg-[#141b24]/45"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-[14px] font-medium text-[#eef2f8]">
                          {op.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tabular text-[12px] text-[#6c7a90]">
                          <span>
                            от {new Intl.NumberFormat("ru-RU").format(op.price)} ₽
                          </span>
                          <span>{op.minutes} мин</span>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                          checked
                            ? "border-[#2563eb] bg-[#2563eb] text-white"
                            : "border-[#eef2f8]/[0.2] bg-[#141b24] text-transparent"
                        }`}
                      >
                        <Check size={12} weight="regular" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <SpotlightSurface
              dataTestId="calc-estimate-card"
              className="rounded-[12px] border border-[#eef2f8]/[0.12] bg-[#141b24] p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#eef2f8]/[0.08] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#1c2533] text-[#7aa7ff]">
                    <Calculator size={17} weight="regular" />
                  </span>
                  <div>
                    <div className="text-[15px] font-medium text-[#eef2f8]">
                      Предварительная смета
                    </div>
                    <div className="flex items-center gap-2 font-mono-tabular text-[12px] text-[#6c7a90]">
                      <span>{selectedBrand}</span>
                      <span>
                        {new Intl.NumberFormat("ru-RU").format(mileage)} км
                      </span>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[12px] text-[#98a4b8]">
                  <Clock size={14} weight="regular" />
                  <span>{formatDuration(calculation.totalMinutes)}</span>
                </span>
              </div>

              <ul className="my-5 space-y-2.5 text-[13px]">
                {calculation.activeOps.map((op) => {
                  const multPrice =
                    Math.round(
                      (op.price * (BRAND_MULTIPLIERS[selectedBrand] ?? 1)) /
                        100,
                    ) * 100;
                  return (
                    <li
                      key={op.id}
                      className="flex items-baseline justify-between gap-4 text-[#98a4b8]"
                    >
                      <span className="truncate">{op.title}</span>
                      <span className="font-mono-tabular shrink-0 text-[#eef2f8]">
                        {new Intl.NumberFormat("ru-RU").format(multPrice)} ₽
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-2 border-t border-[#eef2f8]/[0.08] pt-4">
                {calculation.hasPackageDiscount && (
                  <div className="flex items-center justify-between text-[13px] text-[#22c55e]">
                    <span>Комплексная скидка 7%</span>
                    <span className="font-mono-tabular">
                      -
                      {new Intl.NumberFormat("ru-RU").format(
                        calculation.discountAmount,
                      )}{" "}
                      ₽
                    </span>
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[14px] text-[#98a4b8]">
                    Итого за работы (от)
                  </span>
                  <span
                    data-testid="calc-total-price"
                    className="font-mono-tabular text-[28px] font-medium text-[#eef2f8]"
                  >
                    <NumberTicker value={calculation.total} /> ₽
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <MagneticButton
                  type="button"
                  dataTestId="calc-prefill-booking"
                  onClick={handlePrefillBooking}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#2563eb] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#3b82f6]"
                >
                  <CalendarCheck size={17} weight="regular" />
                  <span>Заполнить заявку</span>
                </MagneticButton>
                <button
                  type="button"
                  data-testid="calc-ask-assistant"
                  onClick={handleAskAssistant}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-4 text-[13px] font-medium text-[#eef2f8] transition-colors hover:bg-[#273142]"
                >
                  <ChatCenteredText size={16} weight="regular" />
                  <span>Передать расчёт мастеру</span>
                </button>
              </div>
            </SpotlightSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
