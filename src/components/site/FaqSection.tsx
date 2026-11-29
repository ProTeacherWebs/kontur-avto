"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChatCenteredText, Plus } from "@phosphor-icons/react";
import { TextReveal } from "@/components/motion/TextReveal";
import { dispatchAskAssistant } from "@/lib/assistant-events";
import type { QaEntryItem } from "@/types/site";

interface FaqSectionProps {
  entries: QaEntryItem[];
}

export function FaqSection({ entries }: FaqSectionProps) {
  const items = entries.slice(0, 6);
  const [openId, setOpenId] = useState<number | null>(items[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="border-t border-[#eef2f8]/[0.09] bg-[#0e131a]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
              <span className="font-mono-tabular text-[#7aa7ff]">07</span>
              <span>Справка сервиса</span>
            </div>
            <TextReveal
              as="h2"
              text="Частые вопросы по регламенту и гарантии"
              className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
            />
            <p className="max-w-[46ch] text-[15px] leading-[1.6] text-[#98a4b8]">
              Ответы обновляются напрямую из базы сервиса. Если вашего вопроса
              нет в списке, спросите мастера-консультанта в правом нижнем углу.
            </p>
            <button
              type="button"
              onClick={() => dispatchAskAssistant("")}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#eef2f8]/[0.16] bg-[#141b24] px-4 text-[13px] font-medium text-[#eef2f8] transition-colors hover:border-[#2563eb] hover:bg-[#1c2533]"
            >
              <ChatCenteredText size={16} weight="regular" />
              <span>Спросить мастера-консультанта</span>
            </button>
          </div>

          <div className="divide-y divide-[#eef2f8]/[0.08] border-y border-[#eef2f8]/[0.08] lg:col-span-7">
            {items.map((entry) => {
              const isOpen = openId === entry.id;
              return (
                <div key={entry.id} data-testid="faq-item">
                  <button
                    type="button"
                    data-testid="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenId((prev) => (prev === entry.id ? null : entry.id))
                    }
                    className="flex w-full items-center justify-between gap-4 px-2 py-5 text-left text-[15px] font-medium text-[#eef2f8] transition-colors hover:bg-[#141b24]/55 sm:px-3"
                  >
                    <span>{entry.question}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="shrink-0 text-[#7aa7ff]"
                    >
                      <Plus size={17} weight="regular" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        data-testid="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-2 pb-5 text-[14px] leading-[1.6] text-[#98a4b8] sm:px-3">
                          {entry.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
