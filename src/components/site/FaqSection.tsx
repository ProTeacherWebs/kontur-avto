"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChatCenteredText, Plus } from "@phosphor-icons/react";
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
      className="border-t border-[#edeef0]/[0.08] bg-[#121316]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-5">
            <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#edeef0] sm:text-[36px]">
              Частые вопросы по регламенту и гарантии
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-[1.6] text-[#a1a5ae]">
              Ответы обновляются напрямую из базы сервиса. Если вашего вопроса
              нет в списке, спросите мастера-консультанта в правом нижнем углу.
            </p>
            <button
              type="button"
              onClick={() => dispatchAskAssistant("")}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#181a1e] px-4 text-[13px] font-medium text-[#edeef0] transition-colors hover:border-[#e05a2b]/60 hover:bg-[#22252b]"
            >
              <ChatCenteredText size={16} weight="regular" />
              <span>Спросить мастера-консультанта</span>
            </button>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {items.map((entry) => {
              const isOpen = openId === entry.id;
              return (
                <div
                  key={entry.id}
                  data-testid="faq-item"
                  className="overflow-hidden rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e]"
                >
                  <button
                    type="button"
                    data-testid="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenId((prev) => (prev === entry.id ? null : entry.id))
                    }
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-[#edeef0] transition-colors hover:bg-[#22252b]/60"
                  >
                    <span>{entry.question}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="shrink-0 text-[#f07a4f]"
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
                        <div className="border-t border-[#edeef0]/[0.06] px-5 pt-3 pb-4 text-[14px] leading-[1.6] text-[#a1a5ae]">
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
