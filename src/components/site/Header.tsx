"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { List, X } from "@phosphor-icons/react";

interface HeaderProps {
  brandName: string;
  primaryCta: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги" },
  { href: "#process", label: "Этапы" },
  { href: "#about", label: "О сервисе" },
  { href: "#booking", label: "Контакты" },
];

export function Header({ brandName, primaryCta }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#edeef0]/[0.08] bg-[#121316]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-[#edeef0] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e05a2b]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#edeef0]/[0.14] bg-[#181a1e]"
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
                stroke="#edeef0"
                strokeWidth="1.5"
              />
              <path
                d="M5.5 8H10.5M8 5.5V10.5"
                stroke="#e05a2b"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </span>
          <span className="text-[16px] font-medium tracking-[-0.01em] whitespace-nowrap">
            {brandName}
          </span>
        </Link>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] font-normal text-[#a1a5ae] transition-colors duration-150 hover:text-[#edeef0] whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <Link
            href="/admin"
            className="text-[14px] font-normal text-[#7c818d] transition-colors duration-150 hover:text-[#edeef0] whitespace-nowrap"
          >
            Админка
          </Link>
          <a
            href="#booking"
            className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[#edeef0] px-4 text-[14px] font-medium text-[#121316] transition-colors duration-150 hover:bg-white active:scale-[0.98] whitespace-nowrap"
          >
            {primaryCta}
          </a>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#edeef0]/[0.12] bg-[#181a1e] text-[#edeef0] transition-colors duration-150 hover:bg-[#22252b] lg:hidden"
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
            className="border-t border-[#edeef0]/[0.08] bg-[#14161a] px-4 py-4 lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[8px] px-3 py-2.5 text-[15px] text-[#edeef0] transition-colors hover:bg-[#22252b]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-[8px] px-3 py-2.5 text-[15px] text-[#a1a5ae] transition-colors hover:bg-[#22252b] hover:text-[#edeef0]"
              >
                Админка
              </Link>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-[8px] bg-[#e05a2b] px-4 text-[15px] font-medium text-[#0d0e10] transition-colors hover:bg-[#ea683a]"
              >
                {primaryCta}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
