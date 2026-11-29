"use client";

import { useMemo, useState } from "react";
import {
  Check,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  X,
} from "@phosphor-icons/react";
import type { AdminQaEntry } from "./types";

interface QaTabProps {
  entries: AdminQaEntry[];
  onChange: (next: AdminQaEntry[]) => void;
}

type SourceFilter = "all" | "admin" | "ai";

function parseKeywordsInput(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function QaTab({ entries, onChange }: QaTabProps) {
  const [filter, setFilter] = useState<SourceFilter>("all");
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [answer, setAnswer] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editKeywords, setEditKeywords] = useState("");
  const [editAnswer, setEditAnswer] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "all" && entry.source !== filter) return false;
      if (!q) return true;
      return (
        entry.question.toLowerCase().includes(q) ||
        entry.answer.toLowerCase().includes(q) ||
        entry.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [entries, filter, search]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          answer,
          keywords: parseKeywordsInput(keywordsText),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        entry?: AdminQaEntry;
      } | null;

      if (!res.ok || !data?.entry) {
        throw new Error(data?.error ?? "Не удалось добавить ответ");
      }

      onChange([data.entry, ...entries]);
      setQuestion("");
      setKeywordsText("");
      setAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения Q&A");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/qa/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: editQuestion,
          answer: editAnswer,
          keywords: parseKeywordsInput(editKeywords),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        entry?: AdminQaEntry;
      } | null;

      if (!res.ok || !data?.entry) {
        throw new Error(data?.error ?? "Не удалось обновить запись");
      }

      const updated = data.entry;
      onChange(entries.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления Q&A");
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/qa/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Не удалось удалить запись");
      onChange(entries.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления Q&A");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#edeef0]/[0.08] pb-4">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[#edeef0]">
          База знаний Q&A ассистента
        </h1>
        <p className="mt-1 text-[13px] text-[#7c818d]">
          Ассистент сначала ищет ответ в этой базе. Новые ответы от AI
          автоматически попадают сюда и становятся админскими после правки
        </p>
      </div>

      {error && (
        <div className="rounded-[8px] border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-2.5 text-[13px] text-[#edeef0]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6"
      >
        <h2 className="text-[16px] font-medium text-[#edeef0]">
          Добавить вопрос и ответ вручную
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="qa-question"
              className="text-[12px] text-[#a1a5ae]"
            >
              Вопрос клиента
            </label>
            <input
              id="qa-question"
              data-testid="admin-qa-question"
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Сколько стоит эвакуатор до вашего сервиса?"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="qa-keywords"
              className="text-[12px] text-[#a1a5ae]"
            >
              Ключевые слова (через запятую, необязательно)
            </label>
            <input
              id="qa-keywords"
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="эвакуатор, доставка, буксировка"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="qa-answer" className="text-[12px] text-[#a1a5ae]">
            Ответ для пользователя
          </label>
          <textarea
            id="qa-answer"
            data-testid="admin-qa-answer"
            rows={2}
            required
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="При ремонте от 25 000 рублей эвакуатор по Москве в пределах МКАД бесплатный."
            className="rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] p-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          data-testid="admin-qa-submit"
          disabled={creating}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#edeef0] px-4 text-[14px] font-medium text-[#121316] transition-colors hover:bg-white disabled:opacity-60"
        >
          <Plus size={16} weight="regular" />
          <span>{creating ? "Сохранение..." : "Добавить ответ"}</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(
            [
              { id: "all", label: "Все" },
              { id: "admin", label: "Админ" },
              { id: "ai", label: "AI" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-[8px] px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                filter === item.id
                  ? "border border-[#e05a2b]/60 bg-[#22252b] text-[#edeef0]"
                  : "border border-[#edeef0]/[0.08] bg-[#181a1e] text-[#a1a5ae] hover:text-[#edeef0]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-[260px]">
          <MagnifyingGlass
            size={15}
            weight="regular"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#7c818d]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по базе знаний"
            className="h-9 w-full rounded-[8px] border border-[#edeef0]/[0.1] bg-[#181a1e] pr-3 pl-8 text-[13px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6 text-[14px] text-[#7c818d]">
            Подходящих записей не найдено
          </div>
        ) : (
          filtered.map((entry) => {
            const isEditing = editingId === entry.id;
            return (
              <div
                key={entry.id}
                data-testid="admin-qa-row"
                className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className="h-9 w-full rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                    />
                    <input
                      type="text"
                      value={editKeywords}
                      onChange={(e) => setEditKeywords(e.target.value)}
                      placeholder="Ключевые слова через запятую"
                      className="h-9 w-full rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[13px] text-[#edeef0]"
                    />
                    <textarea
                      rows={3}
                      value={editAnswer}
                      onChange={(e) => setEditAnswer(e.target.value)}
                      className="w-full rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] p-2.5 text-[13px] text-[#edeef0]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#edeef0]/[0.12] px-3 text-[13px] text-[#a1a5ae] hover:text-[#edeef0]"
                      >
                        <X size={14} weight="regular" />
                        <span>Отмена</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit(entry.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-[#e05a2b] px-3 text-[13px] font-medium text-[#0d0e10] hover:bg-[#ea683a]"
                      >
                        <Check size={14} weight="regular" />
                        <span>Сохранить</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`font-mono-tabular text-[11px] ${
                            entry.source === "admin"
                              ? "text-[#4cc38a]"
                              : "text-[#f07a4f]"
                          }`}
                        >
                          {entry.source === "admin" ? "Админ" : "AI"}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#7c818d]">
                          Обращений: {entry.usageCount}
                        </span>
                        {entry.keywords.length > 0 && (
                          <span className="text-[11px] text-[#7c818d]">
                            Ключи: {entry.keywords.join(", ")}
                          </span>
                        )}
                      </div>
                      <h3 className="text-[15px] font-medium text-[#edeef0]">
                        {entry.question}
                      </h3>
                      <p className="text-[13px] leading-[1.55] text-[#a1a5ae]">
                        {entry.answer}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        aria-label="Редактировать запись Q&A"
                        onClick={() => {
                          setEditingId(entry.id);
                          setEditQuestion(entry.question);
                          setEditKeywords(entry.keywords.join(", "));
                          setEditAnswer(entry.answer);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edeef0]/[0.1] bg-[#22252b] text-[#a1a5ae] hover:text-[#edeef0]"
                      >
                        <PencilSimple size={15} weight="regular" />
                      </button>
                      <button
                        type="button"
                        aria-label="Удалить запись Q&A"
                        onClick={() => void handleDelete(entry.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edeef0]/[0.1] bg-[#22252b] text-[#a1a5ae] hover:text-[#e5484d]"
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
    </div>
  );
}
