"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RollLink } from "@/components/motion/RollLink";

interface FooterProps {
  brandName: string;
  address: string;
}

const FOOTER_LINKS = [
  { href: "#services", label: "Услуги" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#inspection", label: "Контроль" },
  { href: "#process", label: "Этапы" },
  { href: "#faq", label: "Вопросы" },
  { href: "#booking", label: "Контакты" },
];

export function Footer({ brandName, address }: FooterProps) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.code === "KeyA") {
        event.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <footer className="border-t border-[#eef2f8]/[0.09] bg-[#090c10]">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="wordmark-wrap border-b border-[#eef2f8]/[0.07] py-8 sm:py-10">
          <div
            aria-hidden="true"
            className="wordmark font-display font-medium uppercase text-[#eef2f8]/[0.9] select-none"
          >
            {brandName.toUpperCase()}
          </div>
        </div>

        <div className="flex flex-col gap-4 py-7 text-[13px] text-[#6c7a90] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-display text-[13px] font-medium text-[#eef2f8]">
              {brandName}
            </span>
            <span>{address}</span>
            <Link
              href="/admin"
              data-testid="hidden-admin-link"
              aria-label="Служебный вход"
              title="Служебный вход"
              className="inline-block h-2 w-2 rounded-full bg-[#eef2f8]/[0.09] transition-colors duration-200 hover:bg-[#2563eb] focus-visible:bg-[#2563eb] focus-visible:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {FOOTER_LINKS.map((item) => (
              <RollLink
                key={item.href}
                href={item.href}
                label={item.label}
                accent
                className="text-[13px] text-[#6c7a90] hover:text-[#eef2f8]"
              />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
