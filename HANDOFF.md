# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует финальное состояние проекта, проверок и инструкции по запуску.

## Текущий статус
- **Статус проекта**: Завершены все 5 этапов (визуал, Neon PostgreSQL, AI-ассистент Gemini 3.1 Flash Lite / Groq, админ-панель `/admin`, E2E-тесты Playwright).
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, `aws-eu-central-1`, PostgreSQL 18)
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Финальная сводка проверок
- `npm.cmd run lint`: 0 ошибок, 0 предупреждений.
- `npm.cmd run typecheck`: 0 ошибок TypeScript strict.
- `npm.cmd run build`: чистая production-сборка Next.js 16 (Turbopack), все маршруты (`/`, `/admin`, `/api/*`) собраны.
- `npm.cmd run test:e2e`: 4/4 Playwright E2E-теста пройдены (публичный сайт и адаптив, заявка в Neon, AI-ассистент с БД и живым Gemini/Groq + автосохранением + редактированием/удалением сообщений, админка `/admin` с редактированием контента, Q&A и модерацией сообщений).

## Команды для локального запуска
1. Разработка: `npm.cmd run dev` (открыть `http://localhost:3000` и `http://localhost:3000/admin`)
2. Production: `npm.cmd run build` и `npm.cmd run start`
3. E2E-тесты: `npm.cmd run test:e2e`
4. Линтер и типы: `npm.cmd run lint` и `npm.cmd run typecheck`
5. Пароль администратора по умолчанию задаётся в `.env` (`ADMIN_PASSWORD`).
