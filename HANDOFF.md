# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует финальное состояние проекта, проверок и инструкции по запуску.

## Текущий статус
- **Статус проекта**: Завершены все 6 этапов (визуал + Hero-видео, Neon PostgreSQL, AI-ассистент Gemini 3.1 Flash Lite / Groq, админ-панель `/admin` со скрытым входом, интерактивные блоки, E2E-тесты Playwright).
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, `aws-eu-central-1`, PostgreSQL 18)
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Что добавлено на Этапе 6
- Бесшовный зацикленный видеофон `public/videos/hero-workshop.webm` в `HeroSection.tsx` (`autoPlay muted loop playsInline`, строго без `controls`).
- Удалена видимая ссылка/слово «Админка» из шапки и подвала; доступ к `/admin` оставлен по скрытой точке-ссылке в футере (`data-testid="hidden-admin-link"`) и сочетанию клавиш `Alt+Shift+A`.
- Интерактивный калькулятор стоимости (`ServiceCalculatorSection.tsx`), связанный с кликами по `BrandStrip` и автозаполнением `BookingSection` / передачей расчёта AI-ассистенту.
- Интерактивный блок инструментального контроля по 42 точкам (`InspectionChecklistSection.tsx`).
- Интерактивный FAQ-аккордеон (`FaqSection.tsx`) напрямую из таблицы `qa_entries` в Neon.
- Полоса прогресса скролла в `Header.tsx`, `layout`-анимация карточек услуг, счётчики цифр в `AboutStatsSection.tsx`.

## Команды для локального запуска
1. Разработка: `npm.cmd run dev -- -p 3005` (открыть `http://localhost:3005` и `http://localhost:3005/admin`)
2. Production: `npm.cmd run build` и `npm.cmd run start`
3. E2E-тесты: `npm.cmd run test:e2e`
4. Линтер и типы: `npm.cmd run lint` и `npm.cmd run typecheck`
