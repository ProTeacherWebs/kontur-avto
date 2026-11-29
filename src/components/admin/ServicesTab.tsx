"use client";

import { useState } from "react";
import { Check, PencilSimple, Plus, Trash, X } from "@phosphor-icons/react";
import type { ServiceCategory, ServiceItem } from "@/types/site";

interface ServicesTabProps {
  services: ServiceItem[];
  onChange: (next: ServiceItem[]) => void;
}

const CATEGORIES: ServiceCategory[] = [
  "Регламентное ТО",
  "Диагностика",
  "Двигатель и КПП",
  "Ходовая и тормоза",
];

export function ServicesTab({ services, onChange }: ServicesTabProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<ServiceCategory>("Регламентное ТО");
  const [priceFrom, setPriceFrom] = useState("5000");
  const [duration, setDuration] = useState("60 мин");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<ServiceItem>>({});

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          priceFrom: Number(priceFrom),
          duration,
          description,
          featured: false,
          sortOrder: services.length + 1,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        service?: ServiceItem;
      } | null;

      if (!res.ok || !data?.service) {
        throw new Error(data?.error ?? "Не удалось добавить услугу");
      }

      onChange([...services, data.service]);
      setTitle("");
      setDescription("");
      setPriceFrom("5000");
      setDuration("60 мин");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания услуги");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editDraft.title,
          category: editDraft.category,
          priceFrom: Number(editDraft.priceFrom),
          duration: editDraft.duration,
          description: editDraft.description,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        service?: ServiceItem;
      } | null;

      if (!res.ok || !data?.service) {
        throw new Error(data?.error ?? "Не удалось обновить услугу");
      }

      const updated = data.service;
      onChange(services.map((s) => (s.id === id ? updated : s)));
      setEditingId(null);
      setEditDraft({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления");
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Не удалось удалить услугу");
      }
      onChange(services.filter((s) => s.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#edeef0]/[0.08] pb-4">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[#edeef0]">
          Услуги и прайс-лист
        </h1>
        <p className="mt-1 text-[13px] text-[#7c818d]">
          Изменения сразу отражаются на главной странице и в контексте
          AI-ассистента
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
          Добавить услугу
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label
              htmlFor="new-service-title"
              className="text-[12px] text-[#a1a5ae]"
            >
              Название
            </label>
            <input
              id="new-service-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Замена тормозной жидкости"
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-service-cat"
              className="text-[12px] text-[#a1a5ae]"
            >
              Категория
            </label>
            <select
              id="new-service-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-service-price"
                className="text-[12px] text-[#a1a5ae]"
              >
                Цена от, ₽
              </label>
              <input
                id="new-service-price"
                type="number"
                required
                min={0}
                value={priceFrom}
                onChange={(e) => setPriceFrom(e.target.value)}
                className="font-mono-tabular h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-service-duration"
                className="text-[12px] text-[#a1a5ae]"
              >
                Время
              </label>
              <input
                id="new-service-duration"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="new-service-desc"
            className="text-[12px] text-[#a1a5ae]"
          >
            Описание работ
          </label>
          <textarea
            id="new-service-desc"
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Аппаратная замена с прокачкой контура и проверкой герметичности"
            className="rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] p-3 text-[14px] text-[#edeef0] placeholder:text-[#7c818d] focus:border-[#e05a2b] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#edeef0] px-4 text-[14px] font-medium text-[#121316] transition-colors hover:bg-white disabled:opacity-60"
        >
          <Plus size={16} weight="regular" />
          <span>{creating ? "Добавление..." : "Добавить услугу"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {services.map((service) => {
          const isEditing = editingId === service.id;
          return (
            <div
              key={service.id}
              className="rounded-[12px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-5"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                    <input
                      type="text"
                      value={editDraft.title ?? ""}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, title: e.target.value }))
                      }
                      className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0] md:col-span-2"
                    />
                    <select
                      value={editDraft.category ?? service.category}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          category: e.target.value as ServiceCategory,
                        }))
                      }
                      className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={editDraft.priceFrom ?? 0}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            priceFrom: Number(e.target.value),
                          }))
                        }
                        className="font-mono-tabular h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                      />
                      <input
                        type="text"
                        value={editDraft.duration ?? ""}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            duration: e.target.value,
                          }))
                        }
                        className="h-9 rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] px-2.5 text-[14px] text-[#edeef0]"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={editDraft.description ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({
                        ...d,
                        description: e.target.value,
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#edeef0]/[0.14] bg-[#22252b] p-2.5 text-[13px] text-[#edeef0]"
                  />
                  <div className="flex items-center justify-end gap-2">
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
                      onClick={() => void handleSaveEdit(service.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-[#e05a2b] px-3 text-[13px] font-medium text-[#0d0e10] hover:bg-[#ea683a]"
                    >
                      <Check size={14} weight="regular" />
                      <span>Сохранить</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono-tabular text-[12px] text-[#f07a4f]">
                        {service.category}
                      </span>
                      <span className="font-mono-tabular text-[12px] text-[#7c818d]">
                        от {new Intl.NumberFormat("ru-RU").format(service.priceFrom)} ₽ · {service.duration}
                      </span>
                    </div>
                    <h3 className="text-[16px] font-medium text-[#edeef0]">
                      {service.title}
                    </h3>
                    <p className="text-[13px] leading-[1.5] text-[#a1a5ae]">
                      {service.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      aria-label="Редактировать услугу"
                      onClick={() => {
                        setEditingId(service.id);
                        setEditDraft(service);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#edeef0]/[0.1] bg-[#22252b] text-[#a1a5ae] hover:text-[#edeef0]"
                    >
                      <PencilSimple size={15} weight="regular" />
                    </button>
                    <button
                      type="button"
                      aria-label="Удалить услугу"
                      onClick={() => void handleDelete(service.id)}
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
