"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FooterProps {
  brandName: string;
  address: string;
}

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
    <footer className="border-t border-[#edf1f7]/[0.08] bg-[#0b0e13]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-4 py-8 text-[13px] text-[#6f7c92] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-display text-[13px] font-medium text-[#edf1f7]">
            {brandName}
          </span>
          <span>{address}</span>
          <Link
            href="/admin"
            data-testid="hidden-admin-link"
            aria-label="Служебный вход"
            title="Служебный вход"
            className="inline-block h-2 w-2 rounded-full bg-[#edf1f7]/[0.08] transition-colors duration-200 hover:bg-[#2563eb] focus-visible:bg-[#2563eb] focus-visible:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#services"
            className="transition-colors hover:text-[#edf1f7]"
          >
            Услуги
          </a>
          <a
            href="#calculator"
            className="transition-colors hover:text-[#edf1f7]"
          >
            Калькулятор
          </a>
          <a
            href="#inspection"
            className="transition-colors hover:text-[#edf1f7]"
          >
            Контроль
          </a>
          <a href="#process" className="transition-colors hover:text-[#edf1f7]">
            Этапы
          </a>
          <a href="#faq" className="transition-colors hover:text-[#edf1f7]">
            Вопросы
          </a>
          <a href="#booking" className="transition-colors hover:text-[#edf1f7]">
            Контакты
          </a>
        </div>
      </div>
    </footer>
  );
}
