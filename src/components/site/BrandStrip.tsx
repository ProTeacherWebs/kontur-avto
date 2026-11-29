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
      className="border-y border-[#edf1f7]/[0.08] bg-[#0b0e13]"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-[#edf1f7]/[0.06] sm:grid-cols-4 sm:divide-y-0 lg:grid-cols-8 lg:divide-x">
          {SERVICED_BRANDS.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => handleBrandClick(brand.name)}
              className="group relative flex items-center justify-center gap-2.5 px-3 py-4 text-[#9aa5b8] transition-colors duration-150 hover:bg-[#10141b] hover:text-[#edf1f7]"
            >
              <span className="font-mono-tabular text-[11px] text-[#6f7c92] transition-colors duration-150 group-hover:text-[#7aa7ff]">
                {brand.code}
              </span>
              <span className="text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap">
                {brand.name}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] origin-left scale-x-0 bg-[#2563eb] transition-transform duration-200 group-hover:scale-x-100"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
