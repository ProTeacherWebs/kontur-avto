"use client";

import { useState } from "react";
import { Check, FloppyDisk } from "@phosphor-icons/react";
import type { SiteSettingsData } from "@/types/site";

interface ContentTabProps {
  initialSettings: SiteSettingsData;
  onSaved: (next: SiteSettingsData) => void;
}

export function ContentTab({ initialSettings, onSaved }: ContentTabProps) {
  const [form, setForm] = useState<SiteSettingsData>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        settings?: SiteSettingsData;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error ?? "Не удалось сохранить контент");
      }

      if (data?.settings) {
        onSaved(data.settings);
      }
      setStatusMsg("Изменения сохранены и применены к публичному сайту");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка сохранения контента",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edeef0]/[0.08] pb-4">
        <div>
          <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[#edeef0]">
            Контент сайта
          </h1>
          <p className="mt-1 text-[13px] text-[#7c818d]">
            Редактирование текстов первого экрана, принципов сервиса, цифр и
            контактов
          </p>
        </div>

        <button
          type="submit"
          data-testid="admin-save-content"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#e05a2b] px-4 text-[14px] font-medium text-[#0d0e10] transition-colors hover:bg-[#ea683a] disabled:opacity-60"
        >
          <FloppyDisk size={16} weight="regular" />
          <span>{saving ? "Сохранение..." : "Сохранить контент"}</span>
        </button>
      </div>

      {statusMsg && (
        <div
          data-testid="admin-content-saved"
          className="flex items-center gap-2 rounded-[8px] border border-[#4cc38a]/40 bg-[#4cc38a]/10 px-4 py-2.5 text-[13px] text-[#edeef0]"
        >
          <Check size={16} weight="regular" className="text-[#4cc38a]" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-[8px] border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-2.5 text-[13px] text-[#edeef0]">
          {error}
        </div>
      )}

      <section className="space-y-4 rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6">
        <h2 className="text-[16px] font-medium text-[#edeef0]">
          Первый экран (Hero)
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="hero-status"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Статус боксов
            </label>
            <input
              id="hero-status"
              type="text"
              value={form.hero.statusText}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, statusText: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="hero-headline"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Главный заголовок
            </label>
            <input
              id="hero-headline"
              data-testid="admin-hero-headline"
              type="text"
              value={form.hero.headline}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, headline: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="hero-subheadline"
            className="text-[13px] font-medium text-[#a1a5ae]"
          >
            Подзаголовок
          </label>
          <textarea
            id="hero-subheadline"
            rows={2}
            value={form.hero.subheadline}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                hero: { ...prev.hero, subheadline: e.target.value },
              }))
            }
            className="rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] p-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="hero-primary-cta"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Основная кнопка
            </label>
            <input
              id="hero-primary-cta"
              type="text"
              value={form.hero.primaryCta}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, primaryCta: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="hero-secondary-cta"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Вторичная кнопка
            </label>
            <input
              id="hero-secondary-cta"
              type="text"
              value={form.hero.secondaryCta}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, secondaryCta: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6">
        <h2 className="text-[16px] font-medium text-[#edeef0]">
          О сервисе и показатели
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="about-title"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Заголовок блока
            </label>
            <input
              id="about-title"
              type="text"
              value={form.about.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  about: { ...prev.about, title: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="about-lead"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Описание подхода
            </label>
            <input
              id="about-lead"
              type="text"
              value={form.about.lead}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  about: { ...prev.about, lead: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {form.stats.map((stat, idx) => (
            <div
              key={stat.id}
              className="space-y-3 rounded-[10px] border border-[#edeef0]/[0.08] bg-[#14161a] p-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] text-[#7c818d]">
                  Подпись показателя {idx + 1}
                </label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      stats: prev.stats.map((s, i) =>
                        i === idx ? { ...s, label: e.target.value } : s,
                      ),
                    }))
                  }
                  className="h-9 rounded-[6px] border border-[#edeef0]/[0.12] bg-[#22252b] px-2.5 text-[13px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] text-[#7c818d]">Значение</label>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      stats: prev.stats.map((s, i) =>
                        i === idx ? { ...s, value: e.target.value } : s,
                      ),
                    }))
                  }
                  className="font-mono-tabular h-9 rounded-[6px] border border-[#edeef0]/[0.12] bg-[#22252b] px-2.5 text-[13px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] text-[#7c818d]">Сравнение</label>
                <input
                  type="text"
                  value={stat.comparison}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      stats: prev.stats.map((s, i) =>
                        i === idx ? { ...s, comparison: e.target.value } : s,
                      ),
                    }))
                  }
                  className="h-9 rounded-[6px] border border-[#edeef0]/[0.12] bg-[#22252b] px-2.5 text-[13px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-6">
        <h2 className="text-[16px] font-medium text-[#edeef0]">
          Контакты и бренд
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-brand"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Название сервиса
            </label>
            <input
              id="contact-brand"
              type="text"
              value={form.contacts.brandName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, brandName: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-phone"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Телефон
            </label>
            <input
              id="contact-phone"
              type="text"
              value={form.contacts.phone}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, phone: e.target.value },
                }))
              }
              className="font-mono-tabular h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-email"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={form.contacts.email}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, email: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <label
              htmlFor="contact-address"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              Адрес
            </label>
            <input
              id="contact-address"
              type="text"
              value={form.contacts.address}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, address: e.target.value },
                }))
              }
              className="h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-hours"
              className="text-[13px] font-medium text-[#a1a5ae]"
            >
              График работы
            </label>
            <input
              id="contact-hours"
              type="text"
              value={form.contacts.workingHours}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, workingHours: e.target.value },
                }))
              }
              className="font-mono-tabular h-10 rounded-[8px] border border-[#edeef0]/[0.12] bg-[#22252b] px-3 text-[14px] text-[#edeef0] focus:border-[#e05a2b] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
