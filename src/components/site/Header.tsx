"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import { MagneticButton } from "@/components/motion/MagneticButton";

interface HeaderProps {
  brandName: string;
  primaryCta: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#inspection", label: "Контроль" },
  { href: "#process", label: "Этапы" },
  { href: "#faq", label: "Вопросы" },
  { href: "#booking", label: "Контакты" },
];

export function Header({ brandName, primaryCta }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 border-b border-[#edf1f7]/[0.08] bg-[#10141b]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-[#edf1f7] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#edf1f7]/[0.16] bg-[#161c26]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="2"
                y="2"
                width="12"
                height="12"
                rx="2"
                stroke="#edf1f7"
                strokeWidth="1.5"
              />
              <path
                d="M5.5 8H10.5M8 5.5V10.5"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </span>
          <span className="font-display text-[15px] font-medium tracking-[-0.02em] whitespace-nowrap">
            {brandName}
          </span>
        </Link>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] font-normal text-[#9aa5b8] transition-colors duration-150 hover:text-[#edf1f7] whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center lg:flex">
          <MagneticButton
            href="#booking"
            className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[#edf1f7] px-4 text-[14px] font-medium text-[#0b0e13] transition-colors duration-150 hover:bg-white whitespace-nowrap"
          >
            {primaryCta}
          </MagneticButton>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#edf1f7]/[0.14] bg-[#161c26] text-[#edf1f7] transition-colors duration-150 hover:bg-[#1f2735] lg:hidden"
        >
          {mobileOpen ? (
            <X size={18} weight="regular" />
          ) : (
            <List size={18} weight="regular" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[#edf1f7]/[0.08] bg-[#161c26] px-4 py-4 lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[8px] px-3 py-2.5 text-[15px] text-[#edf1f7] transition-colors hover:bg-[#1f2735]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-[8px] bg-[#2563eb] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#3b82f6]"
              >
                {primaryCta}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[#2563eb]"
      />
    </header>
  );
}
