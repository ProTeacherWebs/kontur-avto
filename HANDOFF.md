# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует текущее состояние архитектуры, готовых файлов и следующих шагов. При приближении расхода токенов к 200k используется как опорная точка перед выполнением `/compact`.

## Текущий статус
- **Завершён**: Этап 3 (Боевой AI-ассистент с Cache-First поиском по Neon `qa_entries`, адаптером Gemini 3.1 Flash Lite / Groq и редактированием/удалением сообщений)
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, регион `aws-eu-central-1`, PostgreSQL 18, орг `justFront`)
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Карта созданных и обновлённых файлов
### Этап 1 и Этап 2
- Документация и конфигурация: `PRD.md`, `SPEC.md`, `TASKS.md`, `HANDOFF.md`, `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `drizzle.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`
- Изображения: `public/images/hero-bay.jpg`, `public/images/diagnostics-engine.jpg`, `public/images/alignment-stand.jpg`
- БД и загрузчик: `src/db/schema.ts`, `src/db/index.ts`, `src/db/seed.ts`, `src/lib/site-data.ts`, `src/app/api/requests/route.ts`
- Публичный сайт: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/site/*`

### Этап 3
- `src/lib/qa-matcher.ts` — нормализация, стемминг, извлечение ключевых слов, ранжирование совпадений в `qa_entries` (с приоритетом админских ответов).
- `src/lib/ai.ts` — адаптер `@google/genai` (`gemini-3.1-flash-lite` с fallback на `-preview`) и `groq-sdk`, grounded-промпт с ценами и контактами из Neon.
- `src/lib/auth.ts` — HMAC-подписанные httpOnly-сессии и `timingSafeEqual` для проверки пароля админа.
- `src/app/api/chat/route.ts` — `GET` / `DELETE` истории сессии и `POST` Cache-First (поиск в `qa_entries`, иначе AI + автосохранение в `qa_entries`).
- `src/app/api/chat/messages/[id]/route.ts` — `PATCH` (редактирование с пометкой `edited=true`) и `DELETE` сообщений.
- `src/components/assistant/AssistantWidget.tsx` — полная интеграция с `/api/chat` и `/api/chat/messages/[id]`.

## Следующие шаги (Этап 4 и Этап 5)
1. Реализовать админские API (`/api/admin/auth`, `/content`, `/services`, `/reviews`, `/qa`, `/messages`, `/requests`) и UI в `/admin`.
2. Добавить ключ `GEMINI_API_KEY` или `GROQ_API_KEY` в `.env` для live-тестирования AI-ответов.
3. Написать и прогнать E2E-тесты Playwright (`tests/e2e/autoservice.spec.ts`).
