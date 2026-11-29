"use client";

import { useState } from "react";
import { Check, PencilSimple, Plus, Trash, X } from "@phosphor-icons/react";
import type { ReviewItem } from "@/types/site";

interface ReviewsTabProps {
  reviews: ReviewItem[];
  onChange: (next: ReviewItem[]) => void;
}

export function ReviewsTab({ reviews, onChange }: ReviewsTabProps) {
  const [authorName, setAuthorName] = useState("");
  const [carModel, setCarModel] = useState("");
  const [serviceDone, setServiceDone] = useState("");
  const [quote, setQuote] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<ReviewItem>>({});

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          carModel,
          serviceDone,
          quote,
          rating: 5,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        review?: ReviewItem;
      } | null;

      if (!res.ok || !data?.review) {
        throw new Error(data?.error ?? "Не удалось добавить отзыв");
      }

      onChange([data.review, ...reviews]);
      setAuthorName("");
      setCarModel("");
      setServiceDone("");
      setQuote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: editDraft.authorName,
          carModel: editDraft.carModel,
          serviceDone: editDraft.serviceDone,
          quote: editDraft.quote,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        review?: ReviewItem;
      } | null;
      if (!res.ok || !data?.review) {
        throw new Error(data?.error ?? "Не удалось обновить отзыв");
      }
      const updated = data.review;
      onChange(reviews.map((r) => (r.id === id ? updated : r)));
      setEditingId(null);
      setEditDraft({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления");
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Не удалось удалить отзыв");
      onChange(reviews.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#edeef0]/[0.08] pb-4">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[#edeef0]">
          Отзывы владельцев
        </h1>
        <p className="mt-1 text-[13px] text-[#7c818d]">
          Публикуются на главной странице сервиса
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
          Добавить отзыв
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="rev-author"
              className="text-[12px] text-[#a1a5ae]"
            >
              Имя клиента
            </label>
            <input
              id="rev-author"
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Сергей Морозов"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rev-car" className="text-[12px] text-[#a1a5ae]">
              Модель автомобиля
            </label>
            <input
              id="rev-car"
              type="text"
              required
              value={carModel}
              onChange={(e) => setCarModel(e.target.value)}
              placeholder="Porsche Macan S"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rev-work" className="text-[12px] text-[#a1a5ae]">
              Выполненная работа
            </label>
            <input
              id="rev-work"
              type="text"
              required
              value={serviceDone}
              onChange={(e) => setServiceDone(e.target.value)}
              placeholder="ТО и диагностика ходовой"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rev-quote" className="text-[12px] text-[#a1a5ae]">
            Текст отзыва
          </label>
          <textarea
            id="rev-quote"
            rows={2}
            required
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Краткий отзыв клиента по итогам визита"
            className="rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] p-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#edeef0] px-4 text-[14px] font-medium text-[#121316] transition-colors hover:bg-white disabled:opacity-60"
        >
          <Plus size={16} weight="regular" />
          <span>{creating ? "Сохранение..." : "Добавить отзыв"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {reviews.map((review) => {
          const isEditing = editingId === review.id;
          return (
            <div
              key={review.id}
              className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-5"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input
                      type="text"
                      value={editDraft.authorName ?? ""}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          authorName: e.target.value,
                        }))
                      }
                      className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                    />
                    <input
                      type="text"
                      value={editDraft.carModel ?? ""}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          carModel: e.target.value,
                        }))
                      }
                      className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                    />
                    <input
                      type="text"
                      value={editDraft.serviceDone ?? ""}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          serviceDone: e.target.value,
                        }))
                      }
                      className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={editDraft.quote ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, quote: e.target.value }))
                    }
                    className="w-full rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] p-2.5 text-[13px] text-[#edeef0]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft({});
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#edeef0]/[0.12] px-3 text-[13px] text-[#a1a5ae] hover:text-[#edeef0]"
                    >
                      <X size={14} weight="regular" />
                      <span>Отмена</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(review.id)}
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
                    <div className="font-mono-tabular text-[12px] text-[#7c818d]">
                      {review.authorName} · {review.carModel} ·{" "}
                      {review.serviceDone}
                    </div>
                    <p className="text-[14px] leading-[1.55] text-[#edeef0]">
                      «{review.quote}»
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      aria-label="Редактировать отзыв"
                      onClick={() => {
                        setEditingId(review.id);
                        setEditDraft(review);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edeef0]/[0.1] bg-[#22252b] text-[#a1a5ae] hover:text-[#edeef0]"
                    >
                      <PencilSimple size={15} weight="regular" />
                    </button>
                    <button
                      type="button"
                      aria-label="Удалить отзыв"
                      onClick={() => void handleDelete(review.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edeef0]/[0.1] bg-[#22252b] text-[#a1a5ae] hover:text-[#e5484d]"
                    >
                      <Trash size={15} weight="regular" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
