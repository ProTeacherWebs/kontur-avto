"use client";

import { motion } from "motion/react";
import type { ReviewItem } from "@/types/site";

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section className="border-t border-[#edeef0]/[0.08] bg-[#121316]">
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-[54ch] space-y-3">
          <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edeef0] sm:text-[36px]">
            Отзывы владельцев после визита
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#a1a5ae]">
            Реальные обращения с указанием автомобиля и выполненного перечня
            работ.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {reviews.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.35,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6"
            >
              <blockquote className="text-[15px] leading-[1.6] text-[#edeef0]">
                «{review.quote}»
              </blockquote>

              <div className="mt-6 border-t border-[#edeef0]/[0.08] pt-4">
                <div className="text-[14px] font-medium text-[#edeef0]">
                  {review.authorName}
                </div>
                <div className="mt-0.5 font-mono-tabular text-[12px] text-[#7c818d]">
                  {review.carModel} · {review.serviceDone}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
