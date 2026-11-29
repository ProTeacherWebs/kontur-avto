"use client";

import { motion } from "motion/react";
import { TextReveal } from "@/components/motion/TextReveal";
import type { ReviewItem } from "@/types/site";

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section className="border-t border-[#edf1f7]/[0.08] bg-[#10141b]">
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-[54ch] space-y-3">
          <TextReveal
            as="h2"
            text="Отзывы владельцев после визита"
            className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edf1f7] sm:text-[34px]"
          />
          <p className="text-[15px] leading-[1.6] text-[#9aa5b8]">
            Реальные обращения с указанием автомобиля и выполненного перечня
            работ.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 divide-y divide-[#edf1f7]/[0.08] border-y border-[#edf1f7]/[0.08] md:grid-cols-3 md:divide-x md:divide-y-0">
          {reviews.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0.2, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between py-7 md:px-7 md:first:pl-0 md:last:pr-0"
            >
              <blockquote className="text-[15px] leading-[1.65] text-[#edf1f7]">
                «{review.quote}»
              </blockquote>

              <div className="mt-6 space-y-1 border-t border-[#edf1f7]/[0.08] pt-4">
                <div className="text-[14px] font-medium text-[#edf1f7]">
                  {review.authorName}
                </div>
                <div className="text-[13px] font-medium text-[#7aa7ff]">
                  {review.carModel}
                </div>
                <div className="text-[13px] text-[#6f7c92]">
                  {review.serviceDone}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
