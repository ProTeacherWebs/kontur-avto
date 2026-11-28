# SPEC — Техническая спецификация «Контур Авто»

## 1. Технологический стек
- **Фреймворк**: Next.js 16 (App Router), React 19, TypeScript (`strict: true`)
- **Стили**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Иконки**: `@phosphor-icons/react` (единый набор, `weight="regular"`)
- **Шрифты**: `Manrope` (400, 500, 600) + `JetBrains Mono` (400, 500) через `next/font/google`
- **Анимации**: `motion/react` (UI-состояния, виджет ассистента, scroll-reveal) + `gsap` и `gsap/ScrollTrigger` (секция этапов работы)
- **База данных**: Neon PostgreSQL + `@neondatabase/serverless` + Drizzle ORM (`drizzle-orm`, `drizzle-kit`)
- **AI-провайдеры**: `@google/genai` (по умолчанию `gemini-3.1-flash-lite`) и `groq-sdk` (`llama-3.3-70b-versatile`), переключение через `AI_PROVIDER`
- **Валидация**: `zod`
- **Тестирование и качество**: `@playwright/test`, ESLint 9 (`eslint-config-next`), `tsc --noEmit`

## 2. Визуальные токены
- **Фоны**: `#0d0e10` (глубокий), `#121316` (основной фон страницы), `#181a1e` (карточки), `#22252b` (поднятые поверхности/инпуты)
- **Границы**: `rgba(237, 238, 240, 0.08)` (hairline)
- **Текст**: `#edeef0` (основной), `#a1a5ae` (вторичный), `#7c818d` (приглушённый)
- **Акцент**: `#e05a2b` (hover `#c94c20`, светлый акцентный текст `#f07a4f`)
- **Статус**: `#4cc38a` (онлайн/свободный бокс), `#e5484d` (ошибка)
- **Скругления**: кнопки и инпуты `8px`, карточки `14px`, плавающее окно ассистента `18px`

## 3. Схема базы данных Neon (PostgreSQL / Drizzle)
Файл: `src/db/schema.ts`

1. **`site_settings`** (`id` serial PK, `key` text unique not null, `value` jsonb not null, `updatedAt` timestamp):
   - Ключи: `hero`, `about`, `stats`, `contacts`.
2. **`services`** (`id` serial PK, `title`, `category`, `description`, `priceFrom` integer, `duration`, `featured` boolean, `sortOrder` integer, `createdAt`).
3. **`reviews`** (`id` serial PK, `authorName`, `carModel`, `serviceDone`, `quote`, `rating` integer, `createdAt`).
4. **`qa_entries`** (`id` serial PK, `question` text, `normalizedQuestion` text, `keywords` text[], `answer` text, `source` text `'admin' | 'ai'`, `usageCount` integer, `createdAt`, `updatedAt`).
5. **`chat_messages`** (`id` serial PK, `sessionId` text, `role` text `'user' | 'assistant'`, `content` text, `source` text `'db' | 'ai' | 'user'`, `qaEntryId` integer nullable FK -> `qa_entries.id` onDelete set null, `edited` boolean, `createdAt`, `updatedAt`).
6. **`service_requests`** (`id` serial PK, `customerName`, `phone`, `carModel`, `serviceName`, `comment`, `status` text `'new' | 'confirmed' | 'done'`, `createdAt`).

## 4. API-контракты (Next.js Route Handlers)
- `GET /api/chat?sessionId=...` — история сообщений конкретной сессии.
- `POST /api/chat` — `{ sessionId, message }`:
  1. Валидация через Zod.
  2. Сохранение сообщения пользователя в `chat_messages`.
  3. Поиск в `qa_entries`: нормализация строки (нижний регистр, очистка пунктуации, стемминг/токены), точное совпадение, нечёткое совпадение по триграммам/коэффициенту Жаккара и ключевым словам (порог >= 0.52).
  4. Если найдено: инкремент `usageCount`, ответ берётся из `qa_entries.answer`, `source = 'db'`.
  5. Если не найдено: вызов AI (`gemini-3.1-flash-lite` или `groq`), в системный промпт передаются текущие услуги, цены и контакты из Neon. Полученный ответ сохраняется в `qa_entries` (`source = 'ai'`) и в `chat_messages` (`source = 'ai'`).
- `PATCH /api/chat/messages/[id]` — редактирование текста сообщения (`{ sessionId, content }` для пользователя или с админ-сессией для любого сообщения), выставляет `edited = true`.
- `DELETE /api/chat/messages/[id]` — удаление сообщения из `chat_messages` (проверка `sessionId` или админ-сессии).
- `POST /api/requests` — создание заявки на сервис в `service_requests`.
- `POST /api/admin/auth`, `DELETE /api/admin/auth`, `GET /api/admin/auth` — вход/выход/проверка админ-сессии (HMAC-SHA256 в `httpOnly` cookie).
- `GET/PUT /api/admin/content` — чтение и обновление `site_settings` + `revalidatePath('/')`.
- `GET/POST /api/admin/services`, `PATCH/DELETE /api/admin/services/[id]` — CRUD услуг + `revalidatePath('/')`.
- `GET/POST /api/admin/reviews`, `PATCH/DELETE /api/admin/reviews/[id]` — CRUD отзывов + `revalidatePath('/')`.
- `GET/POST /api/admin/qa`, `PATCH/DELETE /api/admin/qa/[id]` — CRUD базы знаний Q&A (при правке записи админом `source` обновляется на `'admin'`).
- `GET /api/admin/messages`, `PATCH/DELETE /api/admin/messages/[id]` — управление сообщениями чата из админки.
- `GET/PATCH/DELETE /api/admin/requests` — просмотр и смена статуса заявок.

## 5. План тестирования и верификации
- После каждого этапа: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`.
- Финальный этап: Playwright E2E (`tests/e2e/autoservice.spec.ts`) с проверкой:
  1. Отрисовки публичного сайта и фильтрации услуг.
  2. Отправки заявки.
  3. Диалога с AI-ассистентом: ответа из базы сервиса и AI-фоллбэка с автосохранением в БД + последующего повторного запроса уже из БД.
  4. Редактирования и удаления сообщений в чате.
  5. Входа в `/admin`, изменения контента сайта и проверки отображения на `/`, создания/редактирования/удаления Q&A и сообщений.
