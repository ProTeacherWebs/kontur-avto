"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle, Gauge, Wrench } from "@phosphor-icons/react";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { TextReveal } from "@/components/motion/TextReveal";

interface InspectionPoint {
  name: string;
  tolerance: string;
  tool: string;
}

interface InspectionZone {
  id: string;
  label: string;
  pointsCount: number;
  duration: string;
  equipment: string;
  summary: string;
  checks: InspectionPoint[];
}

const INSPECTION_ZONES: InspectionZone[] = [
  {
    id: "engine",
    label: "Двигатель и ГРМ",
    pointsCount: 12,
    duration: "35 мин",
    equipment: "Видеоэндоскоп HD, осциллограф, дымогенератор",
    summary:
      "Оцениваем фазы газораспределения, герметичность впуска, состояние стенок цилиндров и коррекции топливоподачи под нагрузкой.",
    checks: [
      {
        name: "Растяжение цепи и смещение фаз ГРМ",
        tolerance: "до 3.0 deg",
        tool: "Осциллограф и сканер",
      },
      {
        name: "Зеркало цилиндров и клапаны (эндоскопия)",
        tolerance: "без задиров",
        tool: "Зонд Full HD 5.5 мм",
      },
      {
        name: "Герметичность впускного тракта и турбины",
        tolerance: "0.0 бар утечки",
        tool: "Дымогенератор 1.2 бар",
      },
      {
        name: "Давление масла на прогретом моторе",
        tolerance: "1.4 - 4.2 бар",
        tool: "Механический манометр",
      },
    ],
  },
  {
    id: "transmission",
    label: "Трансмиссия и привод",
    pointsCount: 10,
    duration: "25 мин",
    equipment: "Дилерский диагностический сканер, термопирометр",
    summary:
      "Проверяем давление пакетов сцеплений, время наполнения фрикционов, люфты приводов и отсутствие течей сальников редукторов.",
    checks: [
      {
        name: "Коррекции времени наполнения пакетов АКПП",
        tolerance: "-25 .. +25 мс",
        tool: "Профильный сканер",
      },
      {
        name: "Состояние и уровень трансмиссионной жидкости",
        tolerance: "40 C контрольно",
        tool: "ИК-термометр и проба",
      },
      {
        name: "ШРУСы, эластичная муфта и крестовины кардана",
        tolerance: "люфт < 0.5 мм",
        tool: "Силовой рычаг и осмотр",
      },
      {
        name: "Сальники раздаточной коробки и редукторов",
        tolerance: "сухой корпус",
        tool: "Инспекция на подъёмнике",
      },
    ],
  },
  {
    id: "suspension",
    label: "Ходовая и рулевое",
    pointsCount: 11,
    duration: "25 мин",
    equipment: "Стенд Hunter 3D, люфт-детектор, индикатор биения",
    summary:
      "Измеряем углы развала и схождения, проверяем сайлентблоки под рабочей нагрузкой и состояние пневмобаллонов.",
    checks: [
      {
        name: "Углы установки колёс (передняя и задняя оси)",
        tolerance: "допуск OEM",
        tool: "Оптический стенд 3D",
      },
      {
        name: "Сайлентблоки рычагов и шаровые опоры",
        tolerance: "без надрывов",
        tool: "Пневматический детектор",
      },
      {
        name: "Амортизаторы и герметичность пневмостоек",
        tolerance: "утечка 0%",
        tool: "Мыльный тест и вибро",
      },
      {
        name: "Люфт рулевой рейки и наконечников",
        tolerance: "0.0 мм стука",
        tool: "Микрометр и тест-проезд",
      },
    ],
  },
  {
    id: "brakes",
    label: "Тормоза и электроника",
    pointsCount: 9,
    duration: "20 мин",
    equipment: "Микрометр, тестер тормозной жидкости, АКБ-анализатор",
    summary:
      "Замеряем остаточную толщину дисков с точностью до десятой миллиметра, проверяем точку кипения жидкости и состояние бортовой сети.",
    checks: [
      {
        name: "Толщина и осевое биение тормозных дисков",
        tolerance: "биение < 0.05 мм",
        tool: "Индикатор часового типа",
      },
      {
        name: "Содержание влаги в тормозной жидкости DOT 4",
        tolerance: "< 1.5% влаги",
        tool: "Рефрактометр",
      },
      {
        name: "Пусковой ток АКБ и заряд генератора под нагрузкой",
        tolerance: "13.8 - 14.6 В",
        tool: "Тестер Midtronics",
      },
      {
        name: "Архив ошибок по всем электронным блокам",
        tolerance: "0 активных DTC",
        tool: "Дилерский комплекс",
      },
    ],
  },
];

export function InspectionChecklistSection() {
  const [activeZoneId, setActiveZoneId] = useState<string>(
    INSPECTION_ZONES[0].id,
  );
  const currentZone =
    INSPECTION_ZONES.find((zone) => zone.id === activeZoneId) ??
    INSPECTION_ZONES[0];

  return (
    <section
      id="inspection"
      className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="max-w-[60ch] space-y-3">
        <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
          <span className="font-mono-tabular text-[#7aa7ff]">03</span>
          <span>Инструментальная карта</span>
        </div>
        <TextReveal
          as="h2"
          text="Инструментальный контроль по 42 точкам"
          className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
        />
        <p className="text-[15px] leading-[1.6] text-[#98a4b8] sm:text-[16px]">
          Выберите узел автомобиля, чтобы посмотреть контрольные допуски и
          измерительные приборы, которыми проверяем машину при каждой приёмке.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Узлы инструментального контроля"
        className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#eef2f8]/[0.08]"
      >
        {INSPECTION_ZONES.map((zone) => {
          const active = zone.id === currentZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`inspection-tab-${zone.id}`}
              onClick={() => setActiveZoneId(zone.id)}
              className={`relative shrink-0 pb-3.5 text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
                active
                  ? "text-[#eef2f8]"
                  : "text-[#6c7a90] hover:text-[#98a4b8]"
              }`}
            >
              <span>{zone.label}</span>
              {active && (
                <motion.span
                  layoutId="inspectionZoneLine"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#2563eb]"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentZone.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          data-testid="inspection-panel"
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <SpotlightSurface className="h-full rounded-[12px] border border-[#eef2f8]/[0.1] bg-[#141b24] p-6 sm:p-7">
              <div className="flex h-full flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#1c2533] text-[#7aa7ff]">
                      <Gauge size={18} weight="regular" />
                    </span>
                    <div className="flex items-center gap-3 font-mono-tabular text-[12px] text-[#6c7a90]">
                      <span>{currentZone.pointsCount} точек</span>
                      <span>{currentZone.duration}</span>
                    </div>
                  </div>

                  <h3 className="font-display text-[20px] font-medium tracking-[-0.015em] text-[#eef2f8]">
                    {currentZone.label}
                  </h3>

                  <p className="text-[14px] leading-[1.6] text-[#98a4b8]">
                    {currentZone.summary}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 border-t border-[#eef2f8]/[0.08] pt-4 text-[13px] text-[#eef2f8]">
                  <Wrench
                    size={16}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-[#7aa7ff]"
                  />
                  <span>{currentZone.equipment}</span>
                </div>
              </div>
            </SpotlightSurface>
          </div>

          <div className="grid grid-cols-1 border-t border-[#eef2f8]/[0.08] sm:grid-cols-2 lg:col-span-7">
            {currentZone.checks.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between border-b border-[#eef2f8]/[0.08] py-5 sm:px-5 sm:odd:border-r"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle
                    size={17}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-[#22c55e]"
                  />
                  <div className="text-[14px] leading-[1.45] font-medium text-[#eef2f8]">
                    {item.name}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                  <span className="text-[12px] text-[#6c7a90]">
                    {item.tool}
                  </span>
                  <span className="font-mono-tabular text-[12px] text-[#7aa7ff]">
                    {item.tolerance}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
