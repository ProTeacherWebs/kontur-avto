# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует текущее состояние архитектуры, готовых файлов и следующих шагов. При приближении расхода токенов к 200k используется как опорная точка перед выполнением `/compact`.

## Текущий статус
- **Завершён**: Этап 4 (Админ-панель `/admin`: управление контентом сайта, услугами, отзывами, базой знаний Q&A, сообщениями чата и заявками)
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, регион `aws-eu-central-1`, PostgreSQL 18, орг `justFront`)
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Карта созданных и обновлённых файлов
### Этап 1, 2, 3
- Документация и конфигурация: `PRD.md`, `SPEC.md`, `TASKS.md`, `HANDOFF.md`, `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `drizzle.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`
- Изображения: `public/images/hero-bay.jpg`, `public/images/diagnostics-engine.jpg`, `public/images/alignment-stand.jpg`
- БД, AI и утилиты: `src/db/schema.ts`, `src/db/index.ts`, `src/db/seed.ts`, `src/lib/site-data.ts`, `src/lib/qa-matcher.ts`, `src/lib/ai.ts`, `src/lib/auth.ts`, `src/lib/admin-api.ts`
- Публичные API и UI: `src/app/page.tsx`, `src/app/api/requests/route.ts`, `src/app/api/chat/route.ts`, `src/app/api/chat/messages/[id]/route.ts`, `src/components/site/*`, `src/components/assistant/AssistantWidget.tsx`

### Этап 4
- Админские API:
  - `src/app/api/admin/auth/route.ts` (`GET`, `POST`, `DELETE`)
  - `src/app/api/admin/content/route.ts` (`GET`, `PUT` с `revalidatePath("/")`)
  - `src/app/api/admin/services/route.ts` и `[id]/route.ts`
  - `src/app/api/admin/reviews/route.ts` и `[id]/route.ts`
  - `src/app/api/admin/qa/route.ts` и `[id]/route.ts` (фильтр `admin|ai`, правка AI-ответа переводит его в `admin`)
  - `src/app/api/admin/messages/route.ts` и `[id]/route.ts`
  - `src/app/api/admin/requests/route.ts` и `[id]/route.ts`
- Админ-интерфейс:
  - `src/app/admin/page.tsx`
  - `src/components/admin/AdminDashboard.tsx`, `ContentTab.tsx`, `ServicesTab.tsx`, `ReviewsTab.tsx`, `QaTab.tsx`, `MessagesTab.tsx`, `types.ts`

## Следующие шаги (Этап 5)
1. Добавить ключ `GEMINI_API_KEY` (для `gemini-3.1-flash-lite`) или `GROQ_API_KEY` в `.env` для live-тестирования AI-агента.
2. Написать E2E-тесты `tests/e2e/autoservice.spec.ts` (публичный сайт, фильтры, заявка, чат-ассистент из БД и AI + автозапись в БД + редактирование/удаление сообщений, админка `/admin`).
3. Прогнать Playwright E2E-тесты, финальный `lint`, `typecheck`, `build` и сделать финальный push в GitHub.
