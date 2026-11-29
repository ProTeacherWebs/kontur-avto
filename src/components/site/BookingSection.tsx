"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
} from "@phosphor-icons/react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { TextReveal } from "@/components/motion/TextReveal";
import {
  PREFILL_BOOKING_EVENT,
  type PrefillBookingPayload,
} from "@/lib/assistant-events";
import type { ContactsSettings, ServiceItem } from "@/types/site";

interface BookingSectionProps {
  contacts: ContactsSettings;
  services: ServiceItem[];
}

interface FormState {
  customerName: string;
  phone: string;
  carModel: string;
  serviceName: string;
  comment: string;
}

interface FormErrors {
  customerName?: string;
  phone?: string;
  carModel?: string;
}

export function BookingSection({ contacts, services }: BookingSectionProps) {
  const [form, setForm] = useState<FormState>({
    customerName: "",
    phone: "",
    carModel: "",
    serviceName: services[0]?.title ?? "Комплексная диагностика",
    comment: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [prefillNotice, setPrefillNotice] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<PrefillBookingPayload>;
      const detail = custom.detail;
      if (!detail) return;
      setSubmitted(false);
      setPrefillNotice(true);
      setForm((prev) => ({
        ...prev,
        carModel: detail.carModel || prev.carModel,
        comment: detail.comment || prev.comment,
        serviceName: detail.serviceName || prev.serviceName,
      }));
    };
    window.addEventListener(PREFILL_BOOKING_EVENT, handler);
    return () => window.removeEventListener(PREFILL_BOOKING_EVENT, handler);
  }, []);

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    if (form.customerName.trim().length < 2) {
      nextErrors.customerName = "Укажите ваше имя (минимум 2 символа)";
    }
    if (form.phone.replace(/\D/g, "").length < 10) {
      nextErrors.phone = "Введите корректный номер телефона";
    }
    if (form.carModel.trim().length < 2) {
      nextErrors.carModel = "Укажите марку и модель автомобиля";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (response.status === 404) {
        // Stage 1 visual preview fallback before Neon API route is wired in Stage 2
        setSubmitted(true);
        return;
      }

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Не удалось отправить заявку");
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Ошибка отправки заявки",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="border-t border-[#eef2f8]/[0.09] bg-[#090c10]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
                <span className="font-mono-tabular text-[#7aa7ff]">08</span>
                <span>Приёмка и бокс</span>
              </div>
              <TextReveal
                as="h2"
                text="Запись в бокс и контакты"
                className="font-display text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[34px]"
              />
              <p className="text-[15px] leading-[1.6] text-[#98a4b8]">
                Оставьте заявку на удобное время. Мастер-приёмщик перезвонит,
                подтвердит окно и сориентирует по перечню запчастей.
              </p>
            </div>

            <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#eef2f8]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#22c55e]"
              />
              <span>{contacts.bayStatus}</span>
            </div>

            <dl className="space-y-4 border-t border-[#eef2f8]/[0.08] pt-6 text-[14px]">
              <div className="flex items-start gap-3">
                <MapPin
                  size={18}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-[#6c7a90]"
                />
                <div>
                  <dt className="text-[#6c7a90]">Адрес бокса</dt>
                  <dd className="mt-0.5 text-[#eef2f8]">{contacts.address}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  size={18}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-[#6c7a90]"
                />
                <div>
                  <dt className="text-[#6c7a90]">График работы</dt>
                  <dd className="font-mono-tabular mt-0.5 text-[#eef2f8]">
                    {contacts.workingHours}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  size={18}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-[#6c7a90]"
                />
                <div>
                  <dt className="text-[#6c7a90]">Телефон приёмки</dt>
                  <dd className="font-mono-tabular mt-0.5 text-[#eef2f8]">
                    {contacts.phone}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <EnvelopeSimple
                  size={18}
                  weight="regular"
                  className="mt-0.5 shrink-0 text-[#6c7a90]"
                />
                <div>
                  <dt className="text-[#6c7a90]">Почта</dt>
                  <dd className="mt-0.5 text-[#eef2f8]">{contacts.email}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <SpotlightSurface className="rounded-[12px] border border-[#eef2f8]/[0.1] bg-[#141b24] p-6 sm:p-8">
              {submitted ? (
                <div className="space-y-4 py-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#22c55e]/15 text-[#22c55e]">
                    <CheckCircle size={22} weight="regular" />
                  </div>
                  <h3 className="font-display text-[22px] font-medium text-[#eef2f8]">
                    Заявка принята в обработку
                  </h3>
                  <p className="max-w-[46ch] text-[14px] leading-[1.6] text-[#98a4b8]">
                    Мы получили обращение для автомобиля{" "}
                    <span className="text-[#eef2f8]">{form.carModel}</span> и
                    свяжемся по номеру{" "}
                    <span className="font-mono-tabular text-[#eef2f8]">
                      {form.phone}
                    </span>{" "}
                    в течение 15 минут.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        customerName: "",
                        phone: "",
                        carModel: "",
                        serviceName:
                          services[0]?.title ?? "Комплексная диагностика",
                        comment: "",
                      });
                    }}
                    className="inline-flex h-10 items-center rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-4 text-[14px] font-medium text-[#eef2f8] transition-colors hover:bg-[#273142]"
                  >
                    Создать новую заявку
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {prefillNotice && (
                    <div className="rounded-[8px] border border-[#2563eb]/45 bg-[#2563eb]/12 px-3.5 py-2 text-[13px] text-[#eef2f8]">
                      Параметры из калькулятора подставлены в форму
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-name"
                        className="text-[13px] font-medium text-[#eef2f8]"
                      >
                        Имя
                      </label>
                      <input
                        id="booking-name"
                        name="customerName"
                        type="text"
                        value={form.customerName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            customerName: e.target.value,
                          }))
                        }
                        placeholder="Алексей"
                        className="h-11 rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-3.5 text-[14px] text-[#eef2f8] placeholder:text-[#6c7a90] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
                      />
                      {errors.customerName && (
                        <p className="text-[12px] text-[#ef4444]">
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-phone"
                        className="text-[13px] font-medium text-[#eef2f8]"
                      >
                        Телефон
                      </label>
                      <input
                        id="booking-phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="+7 (999) 123-45-67"
                        className="font-mono-tabular h-11 rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-3.5 text-[14px] text-[#eef2f8] placeholder:text-[#6c7a90] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="text-[12px] text-[#ef4444]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-car"
                        className="text-[13px] font-medium text-[#eef2f8]"
                      >
                        Марка и модель авто
                      </label>
                      <input
                        id="booking-car"
                        name="carModel"
                        type="text"
                        value={form.carModel}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            carModel: e.target.value,
                          }))
                        }
                        placeholder="BMW X5 G05, 2021"
                        className="h-11 rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-3.5 text-[14px] text-[#eef2f8] placeholder:text-[#6c7a90] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
                      />
                      {errors.carModel && (
                        <p className="text-[12px] text-[#ef4444]">
                          {errors.carModel}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-service"
                        className="text-[13px] font-medium text-[#eef2f8]"
                      >
                        Услуга
                      </label>
                      <select
                        id="booking-service"
                        name="serviceName"
                        value={form.serviceName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            serviceName: e.target.value,
                          }))
                        }
                        className="h-11 rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] px-3.5 text-[14px] text-[#eef2f8] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
                      >
                        {services.map((service) => (
                          <option key={service.id} value={service.title}>
                            {service.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-comment"
                      className="text-[13px] font-medium text-[#eef2f8]"
                    >
                      Комментарий к обращению
                    </label>
                    <textarea
                      id="booking-comment"
                      name="comment"
                      rows={3}
                      value={form.comment}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          comment: e.target.value,
                        }))
                      }
                      placeholder="Удобный день визита, пробег или описание симптомов"
                      className="rounded-[8px] border border-[#eef2f8]/[0.14] bg-[#1c2533] p-3.5 text-[14px] text-[#eef2f8] placeholder:text-[#6c7a90] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <p className="text-[13px] text-[#ef4444]">{submitError}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-[12px] text-[#6c7a90]">
                      Точная смета согласовывается до начала работ
                    </span>
                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#2563eb] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#3b82f6] disabled:opacity-60 whitespace-nowrap"
                    >
                      <CalendarCheck size={17} weight="regular" />
                      <span>
                        {submitting ? "Отправка..." : "Записаться в сервис"}
                      </span>
                    </MagneticButton>
                  </div>
                </form>
              )}
            </SpotlightSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
