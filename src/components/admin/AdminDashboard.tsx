"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Article,
  ChatCenteredText,
  Database,
  LockKey,
  SignOut,
  Star,
  Wrench,
} from "@phosphor-icons/react";
import { DEFAULT_SITE_SETTINGS } from "@/data/default-content";
import type {
  ReviewItem,
  ServiceItem,
  SiteSettingsData,
} from "@/types/site";
import { ContentTab } from "./ContentTab";
import { MessagesTab } from "./MessagesTab";
import { QaTab } from "./QaTab";
import { ReviewsTab } from "./ReviewsTab";
import { ServicesTab } from "./ServicesTab";
import type {
  AdminMessageItem,
  AdminQaEntry,
  AdminRequestItem,
} from "./types";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
}

type AdminTab = "content" | "services" | "reviews" | "qa" | "messages";

export function AdminDashboard({ initialAuthenticated }: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("content");
  const [loading, setLoading] = useState(initialAuthenticated);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettingsData>(
    DEFAULT_SITE_SETTINGS,
  );
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [qaEntries, setQaEntries] = useState<AdminQaEntry[]>([]);
  const [messages, setMessages] = useState<AdminMessageItem[]>([]);
  const [requests, setRequests] = useState<AdminRequestItem[]>([]);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    Promise.all([
      fetch("/api/admin/content"),
      fetch("/api/admin/services"),
      fetch("/api/admin/reviews"),
      fetch("/api/admin/qa"),
      fetch("/api/admin/messages"),
      fetch("/api/admin/requests"),
    ])
      .then(
        async ([
          contentRes,
          servicesRes,
          reviewsRes,
          qaRes,
          messagesRes,
          requestsRes,
        ]) => {
          if (cancelled) return;
          if (contentRes.status === 401) {
            setAuthenticated(false);
            return;
          }

          const [
            contentData,
            servicesData,
            reviewsData,
            qaData,
            messagesData,
            requestsData,
          ] = await Promise.all([
            contentRes.json(),
            servicesRes.json(),
            reviewsRes.json(),
            qaRes.json(),
            messagesRes.json(),
            requestsRes.json(),
          ]);

          if (cancelled) return;
          if (contentData?.settings) setSettings(contentData.settings);
          if (Array.isArray(servicesData?.services))
            setServices(servicesData.services);
          if (Array.isArray(reviewsData?.reviews))
            setReviews(reviewsData.reviews);
          if (Array.isArray(qaData?.entries)) setQaEntries(qaData.entries);
          if (Array.isArray(messagesData?.messages))
            setMessages(messagesData.messages);
          if (Array.isArray(requestsData?.requests))
            setRequests(requestsData.requests);
          setLoadError(null);
        },
      )
      .catch(() => {
        if (!cancelled) {
          setLoadError("Не удалось загрузить данные админ-панели");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error ?? "Неверный пароль");
      }

      setPassword("");
      setLoading(true);
      setAuthenticated(true);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Ошибка входа в админку",
      );
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#10141b] px-4 text-[#edf1f7]">
        <div className="w-full max-w-[420px] space-y-6 rounded-[14px] border border-[#edf1f7]/[0.08] bg-[#161c26] p-8">
          <div className="space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#1f2735] text-[#7aa7ff]">
              <LockKey size={20} weight="regular" />
            </div>
            <h1 className="text-[22px] font-medium tracking-[-0.02em]">
              Вход в панель управления
            </h1>
            <p className="text-[13px] leading-[1.55] text-[#6f7c92]">
              Управление контентом сайта, базой знаний ассистента и заявками
              «Контур Авто»
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="admin-password"
                className="text-[13px] font-medium text-[#edf1f7]"
              >
                Пароль администратора
              </label>
              <input
                id="admin-password"
                data-testid="admin-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль из .env"
                className="h-11 rounded-[8px] border border-[#edf1f7]/[0.12] bg-[#1f2735] px-3.5 text-[14px] text-[#edf1f7] placeholder:text-[#6f7c92] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-[13px] text-[#f0565c]">{authError}</p>
            )}

            <button
              type="submit"
              data-testid="admin-login-btn"
              disabled={loggingIn}
              className="inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-[#2563eb] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#3b82f6] disabled:opacity-60"
            >
              {loggingIn ? "Проверка..." : "Войти в панель"}
            </button>
          </form>

          <div className="border-t border-[#edf1f7]/[0.08] pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[13px] text-[#9aa5b8] transition-colors hover:text-[#edf1f7]"
            >
              <ArrowLeft size={15} weight="regular" />
              <span>Вернуться на сайт</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    testId: string;
  }[] = [
    {
      id: "content",
      label: "Контент сайта",
      icon: <Article size={17} weight="regular" />,
      testId: "admin-tab-content",
    },
    {
      id: "services",
      label: "Услуги",
      icon: <Wrench size={17} weight="regular" />,
      testId: "admin-tab-services",
    },
    {
      id: "reviews",
      label: "Отзывы",
      icon: <Star size={17} weight="regular" />,
      testId: "admin-tab-reviews",
    },
    {
      id: "qa",
      label: "База знаний Q&A",
      icon: <Database size={17} weight="regular" />,
      testId: "admin-tab-qa",
    },
    {
      id: "messages",
      label: "Сообщения и заявки",
      icon: <ChatCenteredText size={17} weight="regular" />,
      testId: "admin-tab-messages",
    },
  ];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#10141b] text-[#edf1f7] lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#edf1f7]/[0.08] bg-[#0b0e13] p-4 lg:w-[248px] lg:border-r lg:border-b-0">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2 pt-1">
            <div>
              <div className="text-[15px] font-medium text-[#edf1f7]">
                {settings.contacts.brandName}
              </div>
              <div className="text-[12px] text-[#6f7c92]">
                Панель администратора
              </div>
            </div>
          </div>

          <nav
            aria-label="Разделы админки"
            className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={item.testId}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] transition-colors whitespace-nowrap ${
                    active
                      ? "border border-[#edf1f7]/[0.1] bg-[#1f2735] font-medium text-[#edf1f7]"
                      : "text-[#9aa5b8] hover:bg-[#161c26] hover:text-[#edf1f7]"
                  }`}
                >
                  <span className={active ? "text-[#7aa7ff]" : "text-[#6f7c92]"}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#edf1f7]/[0.08] pt-4 lg:mt-0 lg:flex-col lg:items-stretch">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#edf1f7]/[0.08] bg-[#161c26] px-3 text-[13px] text-[#edf1f7] transition-colors hover:bg-[#1f2735]"
          >
            <ArrowLeft size={15} weight="regular" />
            <span>Открыть сайт</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex h-9 items-center gap-2 rounded-[8px] px-3 text-[13px] text-[#6f7c92] transition-colors hover:bg-[#161c26] hover:text-[#edf1f7]"
          >
            <SignOut size={15} weight="regular" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-[1120px]">
          {loadError && (
            <div className="mb-6 rounded-[8px] border border-[#f0565c]/40 bg-[#f0565c]/10 px-4 py-3 text-[13px]">
              {loadError}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="h-10 w-64 rounded-[8px] bg-[#161c26]" />
              <div className="h-64 rounded-[14px] bg-[#161c26]" />
            </div>
          ) : (
            <>
              {activeTab === "content" && (
                <ContentTab
                  initialSettings={settings}
                  onSaved={(next) => setSettings(next)}
                />
              )}
              {activeTab === "services" && (
                <ServicesTab
                  services={services}
                  onChange={(next) => setServices(next)}
                />
              )}
              {activeTab === "reviews" && (
                <ReviewsTab
                  reviews={reviews}
                  onChange={(next) => setReviews(next)}
                />
              )}
              {activeTab === "qa" && (
                <QaTab
                  entries={qaEntries}
                  onChange={(next) => setQaEntries(next)}
                />
              )}
              {activeTab === "messages" && (
                <MessagesTab
                  messages={messages}
                  requests={requests}
                  onMessagesChange={(next) => setMessages(next)}
                  onRequestsChange={(next) => setRequests(next)}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
