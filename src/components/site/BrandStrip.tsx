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
      className="border-y border-[#edeef0]/[0.08] bg-[#0d0e10]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {SERVICED_BRANDS.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => handleBrandClick(brand.name)}
              className="flex items-center justify-center gap-2.5 rounded-[8px] border border-[#edeef0]/[0.06] bg-[#14161a] px-3 py-2.5 text-[#a1a5ae] transition-colors duration-150 hover:border-[#e05a2b]/50 hover:text-[#edeef0] active:scale-[0.98]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle
                  cx="10"
                  cy="10"
                  r="8.5"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <text
                  x="10"
                  y="12.5"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="7"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  {brand.code}
                </text>
              </svg>
              <span className="text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap">
                {brand.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
