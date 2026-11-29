"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const SESSION_STORAGE_KEY = "kontur_chat_session";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (existing && existing.length >= 3) return existing;
  const generated = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  window.localStorage.setItem(SESSION_STORAGE_KEY, generated);
  return generated;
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
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");

  const sessionIdRef = useRef("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const starterQuestions = useMemo(() => {
    const fromDb = initialQaEntries
      .slice(0, 2)
      .map((entry) => entry.question);
    const serviceQuestion = services[0]
      ? `Сколько стоит «${services[0].title}»?`
      : "Сколько стоит диагностика автомобиля?";
    return [...fromDb, serviceQuestion].slice(0, 3);
  }, [initialQaEntries, services]);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    sessionIdRef.current = sid;
    if (!sid) return;

    let cancelled = false;

    fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: ChatMessageItem[] } | null) => {
        if (!cancelled && data?.messages) {
          setMessages(data.messages);
        }
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || sending) return;

      const activeSid = sessionIdRef.current || getOrCreateSessionId();
      if (!activeSid) return;
      sessionIdRef.current = activeSid;

      setError(null);
      setSending(true);
      setInput("");

      const tempUserId = `temp_u_${Date.now()}`;
      const optimisticMsg: ChatMessageItem = {
        id: tempUserId,
        role: "user",
        content: trimmed,
        source: "user",
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticMsg]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: activeSid, message: trimmed }),
        });

        const data = (await res.json().catch(() => null)) as {
          error?: string;
          userMessage?: ChatMessageItem | null;
          assistantMessage?: ChatMessageItem;
        } | null;

        if (!res.ok) {
          if (data?.userMessage) {
            const persistedUser = data.userMessage;
            setMessages((prev) =>
              prev.map((m) => (m.id === tempUserId ? persistedUser : m)),
            );
          } else {
            setMessages((prev) => prev.filter((m) => m.id !== tempUserId));
          }
          throw new Error(data?.error ?? "Не удалось получить ответ ассистента");
        }

        if (data?.userMessage && data?.assistantMessage) {
          const persistedUser = data.userMessage;
          const persistedAssistant = data.assistantMessage;
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== tempUserId),
            persistedUser,
            persistedAssistant,
          ]);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Ошибка связи с ассистентом",
        );
      } finally {
        setSending(false);
      }
    },
    [sending],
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

    const activeSid = sessionIdRef.current || getOrCreateSessionId();
    sessionIdRef.current = activeSid;
    setError(null);

    if (messageId.startsWith("temp_")) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, content: nextText, edited: true } : msg,
        ),
      );
      setEditingId(null);
      setEditingDraft("");
      return;
    }

    try {
      const res = await fetch(`/api/chat/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: activeSid, content: nextText }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Не удалось сохранить правку");
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, content: nextText, edited: true } : msg,
        ),
      );
      setEditingId(null);
      setEditingDraft("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка сохранения сообщения",
      );
    }
  }

  async function handleDeleteMessage(messageId: string) {
    const activeSid = sessionIdRef.current || getOrCreateSessionId();
    sessionIdRef.current = activeSid;
    setError(null);

    if (messageId.startsWith("temp_")) {
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
      if (editingId === messageId) {
        setEditingId(null);
        setEditingDraft("");
      }
      return;
    }

    try {
      const res = await fetch(
        `/api/chat/messages/${messageId}?sessionId=${encodeURIComponent(activeSid)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Не удалось удалить сообщение");
      }

      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
      if (editingId === messageId) {
        setEditingId(null);
        setEditingDraft("");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка удаления сообщения",
      );
    }
  }

  async function handleClearChat() {
    const activeSid = sessionIdRef.current || getOrCreateSessionId();
    sessionIdRef.current = activeSid;
    const prevMessages = messages;
    setError(null);
    setMessages([]);
    if (!activeSid) return;

    try {
      const res = await fetch(
        `/api/chat?sessionId=${encodeURIComponent(activeSid)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        throw new Error("Не удалось очистить историю");
      }
    } catch (err) {
      setMessages(prevMessages);
      setError(
        err instanceof Error ? err.message : "Ошибка очистки истории",
      );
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
            data-testid="assistant-panel"
            aria-label="Чат с мастером-консультантом"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[min(560px,calc(100dvh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[18px] border border-[#edeef0]/[0.12] bg-[#14161a] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:w-[400px]"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[#edeef0]/[0.08] bg-[#181a1e] px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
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
                    {contacts.brandName}: база сервиса и AI-агент
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    data-testid="assistant-clear"
                    aria-label="Очистить историю диалога"
                    title="Очистить чат"
                    onClick={() => void handleClearChat()}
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
                    <p className="text-[12px] text-[#7c818d]">Частые вопросы</p>
                    <div className="flex flex-col gap-2">
                      {starterQuestions.map((q) => (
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
                              data-testid="message-source-badge"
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
                              data-testid="message-edit-input"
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
                                data-testid="message-edit-save"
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
                          <div className="flex items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              data-testid="message-edit-btn"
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
                              data-testid="message-delete-btn"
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
                  data-testid="assistant-input"
                  aria-label="Ваш вопрос мастеру"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос по ремонту или ценам"
                  className="h-10 flex-1 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[13px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:ring-1 focus:ring-[#e05a2b] focus:outline-none"
                />
                <button
                  type="submit"
                  data-testid="assistant-send"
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
