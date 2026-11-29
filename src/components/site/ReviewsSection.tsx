"use client";

import { TextReveal } from "@/components/motion/TextReveal";
import type { ReviewItem } from "@/types/site";

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section className="border-t border-[#eef2f8]/[0.09] bg-[#0e131a]">
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-[54ch] space-y-3">
          <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
            <span className="font-mono-tabular text-[#7aa7ff]">06</span>
            <span>Опыт владельцев</span>
          </div>
          <TextReveal
            as="h2"
            text="Отзывы владельцев после визита"
            className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
          />
          <p className="text-[15px] leading-[1.6] text-[#98a4b8]">
            Реальные обращения с указанием автомобиля и выполненного перечня
            работ.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 divide-y divide-[#eef2f8]/[0.09] border-y border-[#eef2f8]/[0.09] md:grid-cols-3 md:divide-x md:divide-y-0">
          {reviews.map((review, idx) => (
            <article
              key={review.id}
              className="flex flex-col justify-between py-7 md:px-7 md:first:pl-0 md:last:pr-0"
            >
              <div className="space-y-4">
                <span className="font-mono-tabular block text-[12px] text-[#6c7a90]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <blockquote className="text-[15px] leading-[1.65] text-[#eef2f8]">
                  «{review.quote}»
                </blockquote>
              </div>

              <div className="mt-6 space-y-1 border-t border-[#eef2f8]/[0.09] pt-4">
                <div className="text-[14px] font-medium text-[#eef2f8]">
                  {review.authorName}
                </div>
                <div className="text-[13px] font-medium text-[#7aa7ff]">
                  {review.carModel}
                </div>
                <div className="text-[13px] text-[#6c7a90]">
                  {review.serviceDone}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
