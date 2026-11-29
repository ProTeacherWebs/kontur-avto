# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует текущее состояние архитектуры, готовых файлов и следующих шагов. При приближении расхода токенов к 200k используется как опорная точка перед выполнением `/compact`.

## Текущий статус
- **Завершён**: Этап 2 (GitHub-репозиторий, Neon PostgreSQL, Drizzle-схема, seed, живая загрузка сайта и API заявок)
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, регион `aws-eu-central-1`, PostgreSQL 18, орг `justFront`)
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Карта созданных и обновлённых файлов
### Этап 1
- Документация: `PRD.md`, `SPEC.md`, `TASKS.md`, `HANDOFF.md`, `.agents/README.md`
- Конфигурация: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `drizzle.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`
- Изображения: `public/images/hero-bay.jpg`, `public/images/diagnostics-engine.jpg`, `public/images/alignment-stand.jpg`
- Типы и данные: `src/types/site.ts`, `src/data/default-content.ts`, `src/lib/assistant-events.ts`
- Компоненты сайта: `src/components/site/MotionProvider.tsx`, `Header.tsx`, `HeroSection.tsx`, `BrandStrip.tsx`, `ServicesSection.tsx`, `ProcessSection.tsx`, `AboutStatsSection.tsx`, `ReviewsSection.tsx`, `BookingSection.tsx`, `Footer.tsx`
- Виджет AI-ассистента: `src/components/assistant/AssistantWidget.tsx`
- Маршруты: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/admin/page.tsx`

### Этап 2
- База данных Neon + Drizzle: `src/db/schema.ts` (6 таблиц: `site_settings`, `services`, `reviews`, `qa_entries`, `chat_messages`, `service_requests`), `src/db/index.ts`, `src/db/seed.ts`
- Загрузчик публичного контента: `src/lib/site-data.ts`
- Живой корень сайта: `src/app/page.tsx` (`force-dynamic`, чтение из Neon)
- API приёмки заявок: `src/app/api/requests/route.ts` (`POST /api/requests` в Neon)

## Ключевые архитектурные решения
1. **Стек**: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, Motion (`motion/react`), GSAP + `ScrollTrigger`, `@phosphor-icons/react`.
2. **БД**: Neon PostgreSQL (`@neondatabase/serverless` + `drizzle-orm/neon-http`). Стартовые данные в Neon: `site_settings` (4), `services` (8), `reviews` (3), `qa_entries` (6).
3. **AI-ассистент (Этап 3)**: Cache-First через `qa_entries`. Если ответ не найден — запрос к Gemini 3.1 Flash Lite (`gemini-3.1-flash-lite`) или Groq, затем автосохранение пары вопрос+ответ в `qa_entries`. Поддержка редактирования и удаления сообщений.
4. **Окружение Windows PowerShell**: запускать команды через `npm.cmd` и `npx.cmd`. `.env` добавлен в `.gitignore`.

## Следующие шаги (Этап 3)
1. Добавить ключ `GEMINI_API_KEY` (для `gemini-3.1-flash-lite`) или `GROQ_API_KEY` в `.env`.
2. Реализовать `src/lib/qa-matcher.ts`, `src/lib/ai.ts`, `src/app/api/chat/route.ts`, `src/app/api/chat/messages/[id]/route.ts`.
3. Подключить `AssistantWidget` к боевым маршрутам (`/api/chat` и `/api/chat/messages/[id]`).
