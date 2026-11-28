# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует текущее состояние архитектуры, готовых файлов и следующих шагов. При приближении расхода токенов к 200k используется как опорная точка перед выполнением `/compact`.

## Текущий статус
- **Завершён**: Этап 1 (Визуал, каркас, документация, локальные скиллы, демо-виджет ассистента)
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Карта созданных файлов (Этап 1)
- Документация: `PRD.md`, `SPEC.md`, `TASKS.md`, `HANDOFF.md`, `.agents/README.md`
- Конфигурация: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `drizzle.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`
- Изображения: `public/images/hero-bay.jpg`, `public/images/diagnostics-engine.jpg`, `public/images/alignment-stand.jpg`
- Типы и данные: `src/types/site.ts`, `src/data/default-content.ts`, `src/lib/assistant-events.ts`
- Компоненты сайта: `src/components/site/MotionProvider.tsx`, `Header.tsx`, `HeroSection.tsx`, `BrandStrip.tsx`, `ServicesSection.tsx`, `ProcessSection.tsx`, `AboutStatsSection.tsx`, `ReviewsSection.tsx`, `BookingSection.tsx`, `Footer.tsx`
- Виджет AI-ассистента: `src/components/assistant/AssistantWidget.tsx`
- Маршруты: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/admin/page.tsx`

## Ключевые архитектурные решения
1. **Стек**: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, Motion (`motion/react`), GSAP + `ScrollTrigger`, `@phosphor-icons/react`.
2. **БД (Этап 2)**: Neon PostgreSQL (`@neondatabase/serverless` + Drizzle ORM).
3. **AI-ассистент (Этап 3)**: Cache-First через таблицу `qa_entries`. Если ответ не найден — запрос к Gemini 3.1 Flash Lite (`gemini-3.1-flash-lite`) или Groq, затем автосохранение пары вопрос+ответ в `qa_entries`. Поддержка редактирования и удаления сообщений.
4. **Дизайн**: Тёмная графитовая палитра (`#0d0e10` / `#121316` / `#181a1e` / `#22252b`), один акцент `#e05a2b`, шрифты `Manrope` + `JetBrains Mono`, строго без `—` в UI, без эмодзи, без дублирования intent у CTA.
5. **Окружение Windows PowerShell**: для запуска скриптов использовать `npm.cmd` и `npx.cmd`.

## Следующие шаги (Этап 2)
1. Настроить удалённый репозиторий GitHub и запушить первый коммит Этапа 1.
2. Создать базу Neon PostgreSQL, ключи Gemini 3.1 Flash Lite / Groq и заполнить `.env`.
3. Реализовать схему Drizzle (`src/db/schema.ts`), `src/db/index.ts`, `src/db/seed.ts` и подключить главную страницу и форму записи к Neon.
