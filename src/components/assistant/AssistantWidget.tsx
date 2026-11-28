"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChatCenteredText,
  Check,
  PaperPlaneTilt,
  PencilSimple,
  Trash,
  X,
} from "@phosphor-icons/react";
import {
  ASK_ASSISTANT_EVENT,
  type AskAssistantPayload,
} from "@/lib/assistant-events";
import type {
  ChatMessageItem,
  ContactsSettings,
  QaEntryItem,
  ServiceItem,
} from "@/types/site";

interface AssistantWidgetProps {
  initialQaEntries: QaEntryItem[];
  services: ServiceItem[];
  contacts: ContactsSettings;
}

const STARTER_QUESTIONS = [
  "Сколько стоит плановое ТО и замена масла?",
  "Какая гарантия на работы и запчасти?",
  "Сколько стоит замена цепи ГРМ?",
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token.length >= 2);
}

function findLocalQaMatch(
  question: string,
  entries: QaEntryItem[],
): QaEntryItem | null {
  const normalizedInput = normalizeText(question);
  const inputTokens = new Set(tokenize(question));

  let bestEntry: QaEntryItem | null = null;
  let bestScore = 0;

  for (const entry of entries) {
    const normalizedEntry = normalizeText(entry.question);
    if (normalizedEntry === normalizedInput) {
      return entry;
    }

    let score = 0;
    const entryTokens = tokenize(entry.question);
    if (entryTokens.length > 0 && inputTokens.size > 0) {
      const overlap = entryTokens.filter((token) =>
        inputTokens.has(token),
      ).length;
      score = overlap / Math.max(entryTokens.length, inputTokens.size);
    }

    for (const kw of entry.keywords) {
      const normKw = normalizeText(kw);
      if (normKw && normalizedInput.includes(normKw)) {
        score = Math.max(score, 0.72);
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestScore >= 0.45 ? bestEntry : null;
}

function buildDemoAiAnswer(
  question: string,
  services: ServiceItem[],
  contacts: ContactsSettings,
): string {
  const qTokens = tokenize(question);
  let matchedService: ServiceItem | null = null;
  let maxOverlap = 0;

  for (const service of services) {
    const sTokens = tokenize(`${service.title} ${service.category}`);
    const overlap = sTokens.filter((t) => qTokens.includes(t)).length;
    if (overlap > maxOverlap) {
      maxOverlap = overlap;
      matchedService = service;
    }
  }

  if (matchedService && maxOverlap >= 1) {
    const price = new Intl.NumberFormat("ru-RU").format(
      matchedService.priceFrom,
    );
    return `По услуге «${matchedService.title}» базовая стоимость составляет от ${price} ₽, ориентировочное время выполнения ${matchedService.duration}. ${matchedService.description} Для точного расчёта по VIN оставьте заявку на сайте или позвоните по номеру ${contacts.phone}.`;
  }

  return `В сервисе «${contacts.brandName}» мы выполняем регламентное ТО, диагностику и ремонт с гарантией 24 месяца. Вы можете записаться через форму на сайте или по телефону ${contacts.phone}, работаем ежедневно ${contacts.workingHours} по адресу ${contacts.address}.`;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AssistantWidget({
  initialQaEntries,
  services,
  contacts,
}: AssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [qaCache, setQaCache] = useState<QaEntryItem[]>(initialQaEntries);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const [sessionId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("kontur_chat_session");
      if (saved) return saved;
      const generated = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem("kontur_chat_session", generated);
      return generated;
    }
    return "sess_ssr";
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || sending) return;

      setError(null);
      setSending(true);
      setInput("");

      const nowIso = new Date().toISOString();
      const userMsg: ChatMessageItem = {
        id: `local_u_${Date.now()}`,
        role: "user",
        content: trimmed,
        source: "user",
        createdAt: nowIso,
      };
      setMessages((prev) => [...prev, userMsg]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, message: trimmed }),
        });

        if (res.status === 404) {
          // Stage 1 preview mode before Neon + Gemini/Groq API routes are connected in Stage 3
          await new Promise((resolve) => setTimeout(resolve, 260));
          const matched = findLocalQaMatch(trimmed, qaCache);

          if (matched) {
            const assistantMsg: ChatMessageItem = {
              id: `local_a_${Date.now() + 1}`,
              role: "assistant",
              content: matched.answer,
              source: "db",
              qaEntryId: matched.id,
              createdAt: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, assistantMsg]);
          } else {
            const aiAnswer = buildDemoAiAnswer(trimmed, services, contacts);
            const newQaId = Date.now();
            setQaCache((prev) => [
              ...prev,
              {
                id: newQaId,
                question: trimmed,
                keywords: tokenize(trimmed).slice(0, 5),
                answer: aiAnswer,
                source: "ai",
                usageCount: 1,
              },
            ]);
            const assistantMsg: ChatMessageItem = {
              id: `local_a_${Date.now() + 1}`,
              role: "assistant",
              content: aiAnswer,
              source: "ai",
              qaEntryId: newQaId,
              createdAt: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, assistantMsg]);
          }
          return;
        }

        if (!res.ok) {
          const payload = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(payload?.error ?? "Не удалось получить ответ");
        }

        const data = (await res.json()) as {
          userMessage: ChatMessageItem;
          assistantMessage: ChatMessageItem;
        };
        setMessages((prev) => [
          ...prev.slice(0, -1),
          data.userMessage,
          data.assistantMessage,
        ]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Ошибка связи с ассистентом",
        );
      } finally {
        setSending(false);
      }
    },
    [contacts, qaCache, sending, services, sessionId],
  );

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<AskAssistantPayload>;
      const question = custom.detail?.question;
      setOpen(true);
      if (question) {
        void sendQuestion(question);
      }
    };
    window.addEventListener(ASK_ASSISTANT_EVENT, handler);
    return () => window.removeEventListener(ASK_ASSISTANT_EVENT, handler);
  }, [sendQuestion]);

  async function handleSaveEdit(messageId: string) {
    const nextText = editingDraft.trim();
    if (!nextText) return;

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, content: nextText, edited: true } : msg,
      ),
    );
    setEditingId(null);
    setEditingDraft("");

    if (!messageId.startsWith("local_")) {
      await fetch(`/api/chat/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, content: nextText }),
      }).catch(() => null);
    }
  }

  async function handleDeleteMessage(messageId: string) {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    if (editingId === messageId) {
      setEditingId(null);
      setEditingDraft("");
    }

    if (!messageId.startsWith("local_")) {
      await fetch(
        `/api/chat/messages/${messageId}?sessionId=${encodeURIComponent(sessionId)}`,
        { method: "DELETE" },
      ).catch(() => null);
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Чат с мастером-консультантом"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[min(560px,calc(100dvh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[18px] border border-[#edeef0]/[0.12] bg-[#14161a] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:w-[400px]"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[#edeef0]/[0.08] bg-[#181a1e] px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#22252b] text-[#f07a4f]">
                  <ChatCenteredText size={18} weight="regular" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-[14px] font-medium text-[#edeef0]">
                      Мастер-консультант
                    </h2>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]"
                    />
                  </div>
                  <p className="truncate text-[12px] text-[#7c818d]">
                    База знаний сервиса и AI-агент
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label="Очистить историю диалога"
                    title="Очистить чат"
                    onClick={() => setMessages([])}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#7c818d] transition-colors hover:bg-[#22252b] hover:text-[#edeef0]"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Закрыть чат"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#a1a5ae] transition-colors hover:bg-[#22252b] hover:text-[#edeef0]"
                >
                  <X size={16} weight="regular" />
                </button>
              </div>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-4 text-[13px] leading-[1.55] text-[#a1a5ae]">
                    Спросите про стоимость работ, сроки ТО, гарантию или адрес
                    бокса. Если ответ есть в базе сервиса, выдам его сразу; если
                    вопрос новый, подключу AI-мастера и сохраню ответ в базу.
                  </div>

                  <div className="space-y-2">
                    <p className="text-[12px] text-[#7c818d]">
                      Частые вопросы
                    </p>
                    <div className="flex flex-col gap-2">
                      {STARTER_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendQuestion(q)}
                          className="rounded-[8px] border border-[#edeef0]/[0.08] bg-[#181a1e] px-3 py-2 text-left text-[13px] text-[#edeef0] transition-colors hover:border-[#e05a2b]/50 hover:bg-[#22252b]"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const isEditing = editingId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      data-testid={`chat-message-${msg.role}`}
                      className={`group flex flex-col gap-1 ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-[12px] px-3.5 py-2.5 text-[13px] leading-[1.55] ${
                          isUser
                            ? "bg-[#22252b] text-[#edeef0]"
                            : "border border-[#edeef0]/[0.08] bg-[#181a1e] text-[#edeef0]"
                        }`}
                      >
                        {!isUser && (
                          <div className="mb-1.5 flex items-center gap-2">
                            <span
                              className={`font-mono-tabular text-[11px] ${
                                msg.source === "db"
                                  ? "text-[#4cc38a]"
                                  : "text-[#f07a4f]"
                              }`}
                            >
                              {msg.source === "db"
                                ? "База сервиса"
                                : "AI-мастер"}
                            </span>
                            {msg.edited && (
                              <span className="text-[11px] text-[#7c818d]">
                                (изменено)
                              </span>
                            )}
                          </div>
                        )}

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              aria-label="Редактировать сообщение"
                              rows={3}
                              value={editingDraft}
                              onChange={(e) => setEditingDraft(e.target.value)}
                              className="w-full rounded-[6px] border border-[#edeef0]/[0.16] bg-[#121316] p-2 text-[13px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(null);
                                  setEditingDraft("");
                                }}
                                className="rounded-[6px] border border-[#edeef0]/[0.12] px-2.5 py-1 text-[12px] text-[#a1a5ae] hover:text-[#edeef0]"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleSaveEdit(msg.id)}
                                className="inline-flex items-center gap-1 rounded-[6px] bg-[#e05a2b] px-2.5 py-1 text-[12px] font-medium text-[#0d0e10] hover:bg-[#ea683a]"
                              >
                                <Check size={13} weight="regular" />
                                <span>Сохранить</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 px-1 text-[11px] text-[#7c818d]">
                        <span className="font-mono-tabular">
                          {formatTime(msg.createdAt)}
                        </span>
                        {isUser && msg.edited && <span>(изменено)</span>}
                        {!isEditing && (
                          <div className="flex items-center gap-1 opacity-75 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              aria-label="Редактировать сообщение"
                              onClick={() => {
                                setEditingId(msg.id);
                                setEditingDraft(msg.content);
                              }}
                              className="rounded p-1 text-[#7c818d] hover:bg-[#22252b] hover:text-[#edeef0]"
                            >
                              <PencilSimple size={13} weight="regular" />
                            </button>
                            <button
                              type="button"
                              aria-label="Удалить сообщение"
                              onClick={() => void handleDeleteMessage(msg.id)}
                              className="rounded p-1 text-[#7c818d] hover:bg-[#22252b] hover:text-[#e5484d]"
                            >
                              <Trash size={13} weight="regular" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex items-start">
                  <div className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] px-3.5 py-2.5 text-[13px] text-[#a1a5ae]">
                    Подбираю ответ по базе сервиса...
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-[8px] border border-[#e5484d]/40 bg-[#e5484d]/10 px-3 py-2 text-[12px] text-[#edeef0]">
                  {error}
                </div>
              )}
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="border-t border-[#edeef0]/[0.08] bg-[#181a1e] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Ваш вопрос мастеру"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос по ремонту или ценам"
                  className="h-10 flex-1 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[13px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:ring-1 focus:ring-[#e05a2b] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Отправить вопрос"
                  disabled={sending || input.trim().length === 0}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#e05a2b] text-[#0d0e10] transition-colors hover:bg-[#ea683a] disabled:opacity-50"
                >
                  <PaperPlaneTilt size={17} weight="regular" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          data-testid="assistant-toggle"
          className="inline-flex h-12 items-center gap-3 rounded-[14px] border border-[#edeef0]/[0.14] bg-[#181a1e] px-4 text-[14px] font-medium text-[#edeef0] shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition-colors duration-150 hover:border-[#e05a2b]/60 hover:bg-[#22252b] active:scale-[0.98]"
        >
          <span className="text-[#f07a4f]">
            <ChatCenteredText size={20} weight="regular" />
          </span>
          <span className="whitespace-nowrap">Мастер-консультант</span>
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#4cc38a]"
          />
        </button>
      </div>
    </div>
  );
}
