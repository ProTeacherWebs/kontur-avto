# TASKS — План задач проекта «Контур Авто»

## Этап 1. Визуал, каркас, локальные скиллы и документация
- [x] Создать отдельную папку проекта `autoservice`
- [x] Локально подключить скиллы `unslop` и `design-taste-frontend` (`tasteskill.dev`) в `.agents/skills/`
- [x] Написать `PRD.md`, `SPEC.md`, `TASKS.md`, `HANDOFF.md`
- [x] Инициализировать Next.js 16, Tailwind v4, Motion, GSAP, Phosphor Icons, Drizzle/Neon, Gemini/Groq SDK, Zod, Playwright
- [x] Сгенерировать 3 фотографии сервиса в `public/images/`
- [x] Реализовать публичный анимированный сайт (Header, Hero, BrandStrip, Services, Process GSAP, About/Stats, Reviews, Booking, Footer)
- [x] Реализовать зафиксированного справа снизу AI-ассистента (чат, демо-поиск по базе + AI fallback, редактирование и удаление сообщений)
- [x] Провести аудит `unslop` + `tasteskill.dev`, запустить `lint`, `typecheck`, `build` и сделать первый коммит

## Этап 2. GitHub и подключение Neon PostgreSQL
- [x] Привязать удалённый репозиторий GitHub и загрузить Этап 1
- [x] Настроить `.env` (`DATABASE_URL`, ключи AI, пароль админа)
- [x] Создать `src/db/schema.ts`, `src/db/index.ts`, `src/db/seed.ts` и применить схему в Neon (`db:push`, `db:seed`)
- [x] Перевести главную страницу и форму записи (`/api/requests`) на живые данные из Neon
- [x] Проверить `lint`, `typecheck`, `build`, закоммитить и отправить в GitHub

## Этап 3. Живой AI-ассистент (БД Neon + Gemini 3.1 Flash Lite / Groq)
- [x] Реализовать алгоритм поиска по `qa_entries` (`src/lib/qa-matcher.ts`)
- [x] Реализовать AI-клиент (`src/lib/ai.ts`) для Gemini 3.1 Flash Lite и Groq с контекстом сайта
- [x] Реализовать `/api/chat` (Cache-First из БД, иначе AI + автозапись вопроса и ответа в `qa_entries`)
- [x] Реализовать `/api/chat/messages/[id]` (редактирование и удаление сообщений в Neon)
- [x] Подключить `AssistantWidget` к боевым API-маршрутам
- [x] Проверить `lint`, `typecheck`, `build`, закоммитить и отправить в GitHub

## Этап 4. Админ-панель (`/admin`)
- [x] Реализовать авторизацию админа (`/api/admin/auth` и `src/lib/auth.ts`)
- [x] Реализовать API для контента, услуг, отзывов, Q&A, сообщений и заявок
- [x] Сверстать и подключить админ-интерфейс в `/admin` (вкладки Контент, Услуги, Отзывы, База Q&A, Сообщения и заявки)
- [x] Проверить `lint`, `typecheck`, `build`, закоммитить и отправить в GitHub

## Этап 5. E2E-тесты Playwright и финальная проверка
- [x] Написать E2E-тесты (`tests/e2e/autoservice.spec.ts`)
- [x] Прогнать Playwright E2E-тесты против работающего приложения и Neon
- [x] Выполнить финальные проверки (`lint`, `typecheck`, `build`), обновить `HANDOFF.md`, закоммитить и отправить в GitHub

## Этап 6. Hero-видео, интерактивные блоки, анимации и скрытая ссылка админки
- [x] Сгенерировать и подключить Hero-видео `public/videos/hero-workshop.webm` без элементов управления (`controls`)
- [x] Убрать слово «Админка» с публичного сайта и добавить скрытую ссылку в подвале + `Alt+Shift+A`
- [x] Добавить интерактивный калькулятор ТО, карту контроля 42 точек, FAQ-аккордеон, скролл-индикатор в шапке и анимацию счётчиков
- [x] Обновить и прогнать E2E-тесты Playwright, проверить `lint`, `typecheck`, `build`, закоммитить и отправить в GitHub

## Этап 7. Дизайн-аудит (`frontend-design`), очистка от нейрослопа и Motion-примитивы
- [x] Заменить AI-шаблонную палитру «чёрный + оранжевый» на **Machined Steel + Cobalt Signal** (`#0b0e13`, `#10141b`, `#161c26`, `#2563eb`) во всём интерфейсе (`site`, `AssistantWidget`, `/admin`)
- [x] Перейти на типографику `Unbounded` + `IBM_Plex_Sans` + `IBM_Plex_Mono` (моноширинный шрифт только для цифр и допусков)
- [x] Реализовать reusable Motion-примитивы в `src/components/motion/` (`TextReveal`, `SpotlightSurface`, `MagneticButton`, `NumberTicker`, `ParallaxMedia`)
- [x] Де-кардифицировать блоки публичного сайта (открытые реестры услуг/этапов/отзывов/FAQ, убрать лишние бейджи, `→` у CTA и разделители `·`)
- [x] Провести preflight-проверку, `lint`, `typecheck`, `build`, Playwright E2E (4/4) и визуальную инспекцию скриншотов, обновить документацию и отправить в GitHub

## Этап 8. Интеграция `GOATED-UI-SKILL` (`frontend-atlas`) и редизайн по швейцарской инженерной сетке
- [x] Установить локально скилл `frontend-atlas` (`flash-hero/GOATED-UI-SKILL`) и пакеты `gsap@latest`, `@gsap/react`, `lenis`
- [x] Настроить `src/lib/gsap.ts`, `SmoothScroll.tsx` (Lenis + `gsap.ticker` только для `/`), CSS-токены движения, `.roll` (`RollLink`), `.wordmark` и `src/app/icon.svg`
- [x] Обновить `Header`, `HeroSection` (12-колоночный ритм + кнопка паузы/запуска видео по WCAG 2.2.2 без `controls`), `BrandStrip` (`01..08`) и `Footer` (широкий логотип `КОНТУР АВТО`)
- [x] Реализовать в `ServicesSection` плавающее hover-превью (`gsap.quickTo` для fine-pointer) и пересобрать `ProcessSection` в CSS `position: sticky` стек с `ScrollTrigger` (`CLS = 0`)
- [x] Синхронизировать секции `01..08`, палитру (`#090c10`/`#0e131a`/`#141b24`/`#eef2f8`/`#2563eb`), таймауты AI-провайдеров (`src/lib/ai.ts`) и hydration-safe `useReducedMotion`
- [x] Провести preflight, `lint`, `typecheck`, `build`, Playwright E2E (4/4), браузерный `motion-audit.mjs` (0 ошибок, `CLS = 0`, `overflow = 0px`) и визуальную проверку, обновить документацию и отправить в GitHub

## Этап 9. Remotion + FFmpeg видеоролик и scroll-driven проезд автомобилей
- [x] Установить `remotion` и `@remotion/cli`, добавить скрипты `video:studio` и `video:build`, настроить `eslint.config.mjs` и `.gitignore`
- [x] Сгенерировать профили BMW и Porsche (`public/remotion/car-sedan-profile.png`, `car-suv-profile.png`) и реализовать 4-актную композицию `KonturDrive` (`1280x720`, 24fps, 96 кадров) в `remotion/compositions/KonturDrive.tsx`
- [x] Собрать через Remotion CLI и встроенный FFmpeg n7.1 файлы `public/videos/kontur-drive.{mp4,webm}`, постер `public/images/drive-poster.jpg` и 96 JPEG-кадров `public/sequence/drive/frame_0001..0096.jpg`
- [x] Реализовать и подключить на `/` секцию `DriveScrollShowcaseSection.tsx` (CSS sticky 96-кадровый canvas через GSAP `ScrollTrigger` поверх Lenis, кнопки перехода к 4 актам и переключатель в `<video controls>`), а также обновить `tests/e2e/autoservice.spec.ts`
- [x] Провести проверки (`PREFLIGHT_OK`, `lint`, `typecheck`, `next build`, Playwright `4 passed`, `motion-audit.mjs` с Playwright Chromium: `p50=8.3ms`, `p95=8.5ms`, `CLS=0`, `overflow=0px`, `errors=0`), обновить документацию и отправить в GitHub

## Этап 10. Фиксированный подарок и мини-игра со скидкой 5%-10%-15%
- [x] Сгенерировать и оптимизировать студийную иконку подарка `public/images/gift-bonus.png` (`192x192` PNG)
- [x] Создать модуль правил ускорения (каждые 10с) и тиров скидок (`5% KONTUR5`, `10% KONTUR10`, `15% KONTUR15`) в `src/lib/gift-game.ts`
- [x] Реализовать виджет и модальную 60fps canvas-игру `src/components/site/GiftRoadGameWidget.tsx` (модель авто, препятствия по 3 полосам, управление клавишами/тапами/кнопками, сохранение в `localStorage` и автозаполнение формы `#booking`), подключить в `src/app/page.tsx`
- [x] Дополнить Playwright E2E-тест проверкой подарка, старта игры, столкновения, выдачи промокода, подстановки в форму и отсутствия наложения кнопок на `390x844`
- [x] Проверить `PREFLIGHT_OK`, `lint`, `typecheck`, `next build`, E2E (`4 passed`), скриншоты и запустить сервер на порту `3005`
