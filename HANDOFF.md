# HANDOFF — Контрольная точка контекста «Контур Авто»

Этот файл фиксирует финальное состояние проекта, проверок и инструкции по запуску.

## Текущий статус
- **Статус проекта**: Завершены все 10 этапов (визуал + Hero-видео, Neon PostgreSQL, AI-ассистент Gemini 3.1 Flash Lite / Groq с таймаутами, админ-панель `/admin` со скрытым входом, интерактивные блоки, дизайн-аудит `frontend-design`, редизайн по `GOATED-UI-SKILL` / `frontend-atlas`, Remotion + FFmpeg видеоролик с покадровым скроллом автомобилей, фиксированный виджет подарка с мини-игрой заезда на скидку 5%-10%-15%, E2E-тесты Playwright).
- **Папка проекта**: `d:\Миша\Ai-Course\Antigravity\autoservice`
- **GitHub репозиторий**: `https://github.com/ProTeacherWebs/kontur-avto` (`main`)
- **Neon проект**: `kontur-avto` (`bitter-heart-77653478`, `aws-eu-central-1`, PostgreSQL 18)
- **Локальные скиллы**: `.agents/skills/frontend-atlas` (`GOATED-UI-SKILL`), `.agents/skills/unslop` и `.agents/skills/taste` (`tasteskill.dev`)

## Что добавлено на Этапе 10
- Добавлена фиксированная кнопка с подарком (`public/images/gift-bonus.png`, `192x192`) в левом нижнем углу через `src/components/site/GiftRoadGameWidget.tsx` и подключена в `src/app/page.tsx` (не пересекается с `AssistantWidget` даже на `390x844`).
- В `src/lib/gift-game.ts` вынесены правила прогрессивной скорости (шаг каждые 10 секунд: `BASE_ROAD_SPEED = 290`, `+65 px/s` за уровень) и расчёт итоговой скидки при завершении заезда (`0-199`: `5% / KONTUR5`, `200-499`: `10% / KONTUR10`, `500+`: `15% / KONTUR15`).
- В модальной HTML5 `<canvas>` мини-игре модель автомобиля движется по 3 полосам и объезжает препятствия (`barrier`, `cone`, `barrel`), управляясь стрелками / `A` / `D`, свайпами, тапами или кнопками под экраном. После столкновения промокод сохраняется в `localStorage` и подставляется в форму записи `#booking` через `dispatchPrefillBooking`.
- Проверки после правок: `PREFLIGHT_OK` (`src/` + `remotion/`), `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` (чистая сборка), Playwright `test:e2e` (`4 passed`, включая прохождение подарка/игры и проверку отсутствия наложения на `390x844`).

## Что добавлено на Этапе 9
- Реализован проект Remotion (`remotion/index.ts`, `remotion/Root.tsx`, `remotion/compositions/KonturDrive.tsx`, `remotion/scripts/build-video.mjs`) и установлены `remotion@4.0.547`, `@remotion/cli@4.0.547`.
- Сценарий «Диагностический тоннель Контур Авто — 42 точки под контролем» (4 акта, `1280x720`, 24fps, 96 кадров): заезд седана BMW 5-серии со светом фар -> лазерное сканирование 42 точек с телеметрией узлов -> выезд седана и заезд Porsche Cayenne Coupe на пост 3D сход-развала -> финальная плашка «Контур Авто — 24 месяца гарантии».
- Пайплайн `npm run video:build` рендерит мастер-видео и нарезает FFmpeg (`n7.1`, короткий GOP `-g 5`) в `public/videos/kontur-drive.mp4`, `public/videos/kontur-drive.webm`, `public/images/drive-poster.jpg` и секвенцию из 96 JPEG-кадров `public/sequence/drive/frame_0001..0096.jpg`.
- Секция `src/components/site/DriveScrollShowcaseSection.tsx` встроена в `src/app/page.tsx` между `BrandStrip` и `ServicesSection`: sticky-сцена `16:9` с прогрессивной очередью декодирования 96 кадров, управлением скроллом через GSAP `ScrollTrigger` + Lenis, кликабельными 4 актами и кнопкой переключения на `<video controls>`.
- Проверки после финальных правок: `PREFLIGHT_OK` (`src/` + `remotion/`), `eslint` (0 ошибок), `tsc --noEmit` (exit 0), `next build` (exit 0), Playwright `test:e2e` (`4 passed`), `motion-audit.mjs` через Playwright Chromium (`p50=8.3ms`, `p95=8.5ms`, `CLS=0`, `overflow=0px`, `stuck-invisible=0`, `errors=0`; зафиксирован только headless D3D/screenshot readback LoAF `564ms@1440` / `134ms@390` с `block=0ms`, `scripts=[]`).

## Что добавлено на Этапе 8
- Установлен и подключён скилл `frontend-atlas` (`https://github.com/flash-hero/GOATED-UI-SKILL`), а также пакеты `gsap@^3.15.1`, `@gsap/react@^2.1.2` и `lenis@^1.3.29`.
- Внедрена гибридная эстетика **Swiss / International Typographic + Data-dense Instrument Panel** с токенами (`#090c10` / `#0e131a` / `#141b24` / `#1c2533` / `#eef2f8` / `#2563eb`) на сайте, в чате и `/admin`, а также индексная навигация по секциям `01..08`.
- Инерционный скролл `SmoothScroll` (Lenis + `gsap.ticker` только для `/` при `scroll-behavior: auto`), CSS `RollLink` на ссылках шапки и подвала, `gsap.quickTo` hover-превью фотографий в `ServicesSection` (строго под fine-pointer) и сигнатурный **CSS Sticky Stacked Deck** в `ProcessSection` с `ScrollTrigger` (`CLS = 0`).
- Добавлены иконка приложения `src/app/icon.svg`, кнопка паузы/запуска фонового видео по WCAG 2.2.2 в `HeroSection`, полноширинный CSS wordmark `КОНТУР АВТО` в `Footer`, hydration-safe `useSyncExternalStore` для `useReducedMotion` (0 ошибок React #418) и 12-секундный таймаут провайдеров в `src/lib/ai.ts`.
- Пакетная проверка `motion-audit.mjs` на 1440px/390px и `prefers-reduced-motion` показала `0` консольных/React ошибок, `CLS = 0`, `overflow = 0px`, `stuck-invisible = 0`, Playwright E2E — `4 passed`.

## Что добавлено на Этапе 7
- Новая палитра **Machined Steel + Cobalt Signal** (`#0b0e13` / `#10141b` / `#161c26` / `#1f2735` / `#2563eb`) синхронизирована на публичном сайте, в `AssistantWidget` и в `/admin`.
- Типографическая система на `next/font/google`: `Unbounded` для заголовков, `IBM_Plex_Sans` для текста и UI, `IBM_Plex_Mono` исключительно для цен, пробегов и технических допусков.
- 5 переиспользуемых Motion-примитивов в `src/components/motion/`: `TextReveal` (побуквенно-словное появление по `useInView` на статическом триггере с поддержкой `useReducedMotion`), `SpotlightSurface` (радиальный световой блик за курсором), `MagneticButton` (микро-притяжение по указателю), `NumberTicker` (плавная анимация счётчиков и цен с сохранением пробелов в метриках), `ParallaxMedia` (глубина изображений по `useScroll`).
- Де-кардифицированные блоки на `/` (`BrandStrip`, реестр `ServicesSection`, чек-лист калькулятора, сетка допусков `InspectionChecklistSection`, шаги `ProcessSection`, `AboutStatsSection`, 3-колоночные `ReviewsSection`, открытый `FaqSection`), убраны шаблонный статус-бейдж в Hero, стрелка `→` в CTA и разделители `·`.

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
5. Видео Remotion + FFmpeg: `npm.cmd run video:studio` (превью в студии) и `npm.cmd run video:build` (пересборка MP4/WebM/постера/96 кадров)
