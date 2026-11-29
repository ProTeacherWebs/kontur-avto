"use client";

import { SERVICED_BRANDS } from "@/data/default-content";
import { dispatchSelectBrand } from "@/lib/assistant-events";

export function BrandStrip() {
  function handleBrandClick(brandName: string) {
    dispatchSelectBrand(brandName);
    const target = document.getElementById("calculator");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section
      aria-label="Обслуживаемые марки автомобилей"
      className="border-y border-[#eef2f8]/[0.09] bg-[#090c10]"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-[#eef2f8]/[0.07] sm:grid-cols-4 sm:divide-y-0 lg:grid-cols-8 lg:divide-x">
          {SERVICED_BRANDS.map((brand, idx) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => handleBrandClick(brand.name)}
              className="group relative flex items-center justify-between gap-2 px-4 py-4 text-[#98a4b8] transition-colors duration-150 hover:bg-[#0e131a] hover:text-[#eef2f8]"
            >
              <span className="font-mono-tabular text-[11px] text-[#6c7a90] transition-colors duration-150 group-hover:text-[#7aa7ff]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap">
                {brand.name}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 bottom-0 h-[2px] origin-left scale-x-0 bg-[#2563eb] transition-transform duration-200 group-hover:scale-x-100"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
