"use client";

import { useState } from "react";
import { Check, PencilSimple, Trash, X } from "@phosphor-icons/react";
import type { AdminMessageItem, AdminRequestItem } from "./types";

interface MessagesTabProps {
  messages: AdminMessageItem[];
  requests: AdminRequestItem[];
  onMessagesChange: (next: AdminMessageItem[]) => void;
  onRequestsChange: (next: AdminRequestItem[]) => void;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessagesTab({
  messages,
  requests,
  onMessagesChange,
  onRequestsChange,
}: MessagesTabProps) {
  const [subTab, setSubTab] = useState<"messages" | "requests">("messages");
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editMsgDraft, setEditMsgDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSaveMessage(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editMsgDraft }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: AdminMessageItem;
      } | null;

      if (!res.ok || !data?.message) {
        throw new Error(data?.error ?? "Не удалось сохранить сообщение");
      }

      const updated = data.message;
      onMessagesChange(messages.map((m) => (m.id === id ? updated : m)));
      setEditingMsgId(null);
      setEditMsgDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    }
  }

  async function handleDeleteMessage(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Не удалось удалить сообщение");
      onMessagesChange(messages.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  async function handleStatusChange(
    id: number,
    status: "new" | "confirmed" | "done",
  ) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        request?: AdminRequestItem;
      } | null;
      if (!res.ok || !data?.request) {
        throw new Error(data?.error ?? "Не удалось обновить статус");
      }
      const updated = data.request;
      onRequestsChange(requests.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления");
    }
  }

  async function handleDeleteRequest(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/requests/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Не удалось удалить заявку");
      onRequestsChange(requests.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#edf1f7]/[0.08] pb-4">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[#edf1f7]">
          Сообщения ассистента и заявки
        </h1>
        <p className="mt-1 text-[13px] text-[#6f7c92]">
          История диалогов в виджете и входящие обращения с формы записи
        </p>
      </div>

      {error && (
        <div className="rounded-[8px] border border-[#f0565c]/40 bg-[#f0565c]/10 px-4 py-2.5 text-[13px] text-[#edf1f7]">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab("messages")}
          className={`rounded-[8px] px-4 py-2 text-[13px] font-medium transition-colors ${
            subTab === "messages"
              ? "border border-[#2563eb]/60 bg-[#1f2735] text-[#edf1f7]"
              : "border border-[#edf1f7]/[0.08] bg-[#161c26] text-[#9aa5b8] hover:text-[#edf1f7]"
          }`}
        >
          Сообщения чата ({messages.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("requests")}
          className={`rounded-[8px] px-4 py-2 text-[13px] font-medium transition-colors ${
            subTab === "requests"
              ? "border border-[#2563eb]/60 bg-[#1f2735] text-[#edf1f7]"
              : "border border-[#edf1f7]/[0.08] bg-[#161c26] text-[#9aa5b8] hover:text-[#edf1f7]"
          }`}
        >
          Заявки на запись ({requests.length})
        </button>
      </div>

      {subTab === "messages" ? (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-[12px] border border-[#edf1f7]/[0.08] bg-[#161c26] p-6 text-[14px] text-[#6f7c92]">
              Сообщений в чате пока нет
            </div>
          ) : (
            messages.map((msg) => {
              const isEditing = editingMsgId === msg.id;
              return (
                <div
                  key={msg.id}
                  data-testid="admin-message-row"
                  data-session-id={msg.sessionId}
                  className="rounded-[12px] border border-[#edf1f7]/[0.08] bg-[#161c26] p-5"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] text-[#6f7c92]">
                        <span className="text-[#edf1f7]">
                          {msg.role === "user" ? "Клиент" : "Ассистент"}
                        </span>
                        <span>Сессия {msg.sessionId.slice(0, 14)}</span>
                      </div>
                      <textarea
                        data-testid="admin-message-edit-input"
                        rows={3}
                        value={editMsgDraft}
                        onChange={(e) => setEditMsgDraft(e.target.value)}
                        className="w-full rounded-[6px] border border-[#edf1f7]/[0.14] bg-[#1f2735] p-2.5 text-[13px] text-[#edf1f7]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMsgId(null)}
                          className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#edf1f7]/[0.12] px-3 text-[13px] text-[#9aa5b8] hover:text-[#edf1f7]"
                        >
                          <X size={14} weight="regular" />
                          <span>Отмена</span>
                        </button>
                        <button
                          type="button"
                          data-testid="admin-message-edit-save"
                          onClick={() => void handleSaveMessage(msg.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-[#2563eb] px-3 text-[13px] font-medium text-white hover:bg-[#3b82f6]"
                        >
                          <Check size={14} weight="regular" />
                          <span>Сохранить</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] text-[#6f7c92]">
                          <span className="text-[#edf1f7]">
                            {msg.role === "user" ? "Клиент" : "Ассистент"}
                          </span>
                          <span>
                            {msg.source === "db"
                              ? "База сервиса"
                              : msg.source === "ai"
                                ? "AI-мастер"
                                : "Вопрос"}
                          </span>
                          <span>Сессия {msg.sessionId.slice(0, 14)}</span>
                          <span>{formatDateTime(msg.createdAt)}</span>
                          {msg.edited && <span>(изменено)</span>}
                        </div>
                        <p className="text-[14px] leading-[1.55] text-[#edf1f7]">
                          {msg.content}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label="Редактировать сообщение"
                          onClick={() => {
                            setEditingMsgId(msg.id);
                            setEditMsgDraft(msg.content);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edf1f7]/[0.1] bg-[#1f2735] text-[#9aa5b8] hover:text-[#edf1f7]"
                        >
                          <PencilSimple size={15} weight="regular" />
                        </button>
                        <button
                          type="button"
                          aria-label="Удалить сообщение"
                          onClick={() => void handleDeleteMessage(msg.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edf1f7]/[0.1] bg-[#1f2735] text-[#9aa5b8] hover:text-[#f0565c]"
                        >
                          <Trash size={15} weight="regular" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-[12px] border border-[#edf1f7]/[0.08] bg-[#161c26] p-6 text-[14px] text-[#6f7c92]">
              Заявок с формы записи пока нет
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                data-testid="admin-request-row"
                className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#edf1f7]/[0.08] bg-[#161c26] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#6f7c92]">
                    <span className="font-medium text-[#edf1f7]">
                      {req.customerName}
                    </span>
                    <span className="font-mono-tabular">{req.phone}</span>
                    <span>{req.carModel}</span>
                    <span className="font-mono-tabular">
                      {formatDateTime(req.createdAt)}
                    </span>
                  </div>
                  <div className="text-[14px] font-medium text-[#7aa7ff]">
                    {req.serviceName}
                  </div>
                  {req.comment && (
                    <p className="text-[13px] text-[#9aa5b8]">{req.comment}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <select
                    aria-label="Статус заявки"
                    value={req.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        req.id,
                        e.target.value as "new" | "confirmed" | "done",
                      )
                    }
                    className="h-9 rounded-[8px] border border-[#edf1f7]/[0.12] bg-[#1f2735] px-3 text-[13px] text-[#edf1f7]"
                  >
                    <option value="new">Новая</option>
                    <option value="confirmed">Подтверждена</option>
                    <option value="done">Выполнена</option>
                  </select>
                  <button
                    type="button"
                    aria-label="Удалить заявку"
                    onClick={() => void handleDeleteRequest(req.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#edf1f7]/[0.1] bg-[#1f2735] text-[#9aa5b8] hover:text-[#f0565c]"
                  >
                    <Trash size={15} weight="regular" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
