"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { FilmStrip, MouseSimple } from "@phosphor-icons/react";
import { TextReveal } from "@/components/motion/TextReveal";
import { gsap, REDUCED_MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

const FRAME_COUNT = 96;
const MAX_DPR = 2;
const emptySubscribe = () => () => {};

function frameSrc(index: number): string {
  return `/sequence/drive/frame_${String(index + 1).padStart(4, "0")}.jpg`;
}

const ACTS = [
  { id: 0, code: "01", label: "Въезд BMW", progress: 0.14 },
  { id: 1, code: "02", label: "Лазер 42 точки", progress: 0.4 },
  { id: 2, code: "03", label: "Смена на Porsche", progress: 0.72 },
  { id: 3, code: "04", label: "Выдача с гарантией", progress: 0.94 },
] as const;

export function DriveScrollShowcaseSection() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastActRef = useRef(0);

  const [videoMode, setVideoMode] = useState(false);
  const [activeAct, setActiveAct] = useState(0);

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const reducedFromMedia = useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(REDUCED_MOTION);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const isReduced = hydrated && reducedFromMedia;

  useGSAP(
    () => {
      if (videoMode) return;
      const canvas = canvasRef.current;
      const track = trackRef.current;
      if (!canvas || !track) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const images: HTMLImageElement[] = new Array(FRAME_COUNT);
      const loaded = new Uint8Array(FRAME_COUNT);
      const reduced = window.matchMedia(REDUCED_MOTION).matches;
      const playhead = { frame: reduced ? 38 : 0 };
      let drawn = -1;
      let cancelled = false;
      let startedLoading = false;
      let rafDrawId = 0;

      const nearestLoaded = (target: number) => {
        for (let d = 0; d < FRAME_COUNT; d++) {
          if (target - d >= 0 && loaded[target - d]) return target - d;
          if (target + d < FRAME_COUNT && loaded[target + d]) return target + d;
        }
        return -1;
      };

      const draw = (force = false) => {
        const idx = nearestLoaded(Math.round(playhead.frame));
        if (idx < 0 || (idx === drawn && !force)) return;
        const img = images[idx];
        if (!img || !img.naturalWidth) return;
        drawn = idx;
        const scale = Math.max(
          canvas.width / img.naturalWidth,
          canvas.height / img.naturalHeight,
        );
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(
          img,
          (canvas.width - w) / 2,
          (canvas.height - h) / 2,
          w,
          h,
        );
      };

      const scheduleDraw = () => {
        if (rafDrawId || cancelled) return;
        rafDrawId = window.requestAnimationFrame(() => {
          rafDrawId = 0;
          if (!cancelled) draw();
        });
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        const cw = Math.max(canvas.clientWidth, 1);
        const ch = Math.max(canvas.clientHeight, 1);
        canvas.width = Math.min(Math.round(cw * dpr), 1280);
        canvas.height = Math.min(Math.round(ch * dpr), 720);
        draw(true);
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      const order: number[] = [0, 38, FRAME_COUNT - 1];
      for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < FRAME_COUNT; i += step) {
          if (!order.includes(i)) order.push(i);
        }
      }

      const loadSingleFrame = async (i: number) => {
        if (cancelled) return;
        const img = new window.Image();
        img.decoding = "async";
        img.src = frameSrc(i);
        try {
          await img.decode();
          if (cancelled) return;
          images[i] = img;
          loaded[i] = 1;
          if (drawn < 0 || Math.abs(i - Math.round(playhead.frame)) <= 4) {
            scheduleDraw();
          }
        } catch {
          // Ignore transient network abort on fast unmount
        }
      };

      const cleanupTimers: Array<() => void> = [];

      const startLoading = () => {
        if (startedLoading) return;
        startedLoading = true;
        const queue = (reduced ? [38, 0] : order).filter((idx) => idx !== 0);
        let cursor = 0;
        const workerCount = reduced ? 1 : 3;

        const runWorker = async () => {
          while (!cancelled) {
            const pos = cursor++;
            if (pos >= queue.length) return;
            await loadSingleFrame(queue[pos]);
            await new Promise<void>((resolve) => {
              window.requestAnimationFrame(() => resolve());
            });
          }
        };

        void loadSingleFrame(0);
        const timerId = window.setTimeout(() => {
          if (cancelled) return;
          for (let w = 0; w < workerCount; w++) {
            void runWorker();
          }
        }, 350);

        cleanupTimers.push(() => window.clearTimeout(timerId));
      };

      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom+=180%",
        once: true,
        onEnter: startLoading,
      });
      startLoading();

      const mm = gsap.matchMedia();
      const handleProgress = (progress: number) => {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }
        const nextAct =
          progress < 0.25 ? 0 : progress < 0.55 ? 1 : progress < 0.81 ? 2 : 3;
        if (nextAct !== lastActRef.current) {
          lastActRef.current = nextAct;
          setActiveAct(nextAct);
        }
        if (!reduced) {
          playhead.frame = progress * (FRAME_COUNT - 1);
          draw();
        }
      };

      mm.add("(min-width: 1024px)", () => {
        ScrollTrigger.create({
          trigger: track,
          start: "top 68px",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => handleProgress(self.progress),
        });
      });

      mm.add("(max-width: 1023px)", () => {
        ScrollTrigger.create({
          trigger: track,
          start: "top 85%",
          end: "bottom 20%",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => handleProgress(self.progress),
        });
      });

      return () => {
        cancelled = true;
        if (rafDrawId) window.cancelAnimationFrame(rafDrawId);
        cleanupTimers.forEach((fn) => fn());
        ro.disconnect();
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [videoMode], revertOnUpdate: true },
  );

  function handleJumpToAct(actProgress: number, actId: number) {
    setVideoMode(false);
    lastActRef.current = actId;
    setActiveAct(actId);
    const track = trackRef.current;
    if (!track || typeof window === "undefined") return;

    const rect = track.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + 68);
      const targetY = docTop - 68 + scrollable * actProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else {
      track.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <section
      id="drive-showcase"
      data-testid="drive-showcase"
      ref={rootRef}
      className="relative border-b border-[#eef2f8]/[0.09] bg-[#090c10]"
    >
      <div ref={trackRef} className="relative lg:h-[210svh]">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-5 px-4 py-14 sm:px-6 lg:sticky lg:top-[68px] lg:h-[calc(100svh-68px)] lg:px-8 lg:py-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-[62ch] space-y-2">
              <div className="flex items-center gap-3 text-[13px] font-medium text-[#98a4b8]">
                <span className="font-mono-tabular text-[#7aa7ff]">LIVE</span>
                <span>Сценарий приёмки при скролле</span>
              </div>
              <TextReveal
                as="h2"
                text="Две машины, 42 точки контроля в одном движении"
                className="font-display text-[24px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[32px]"
              />
            </div>

            <button
              type="button"
              data-testid="drive-video-mode-toggle"
              onClick={() => setVideoMode((prev) => !prev)}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-[8px] border border-[#eef2f8]/[0.16] bg-[#141b24] px-4 text-[13px] font-medium text-[#eef2f8] transition-colors hover:border-[#2563eb] hover:bg-[#1c2533] lg:self-auto whitespace-nowrap"
            >
              {videoMode ? (
                <>
                  <MouseSimple size={16} weight="regular" className="text-[#7aa7ff]" />
                  <span>Управление скроллом</span>
                </>
              ) : (
                <>
                  <FilmStrip size={16} weight="regular" className="text-[#7aa7ff]" />
                  <span>Смотреть ролик целиком</span>
                </>
              )}
            </button>
          </div>

          <div className="relative mx-auto aspect-[16/9] w-full max-w-[min(1120px,calc(58svh*16/9))] overflow-hidden rounded-[12px] border border-[#eef2f8]/[0.14] bg-[#06080c] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <Image
              src="/images/drive-poster.jpg"
              alt="Проезд автомобилей через диагностический тоннель Контур Авто"
              fill
              loading="eager"
              sizes="(max-width: 1280px) 100vw, 1120px"
              className="object-cover"
            />

            {videoMode ? (
              <video
                data-testid="drive-video-player"
                autoPlay
                loop
                muted
                playsInline
                controls
                poster="/images/drive-poster.jpg"
                className="relative z-10 h-full w-full bg-[#06080c] object-cover"
              >
                <source src="/videos/kontur-drive.webm" type="video/webm" />
                <source src="/videos/kontur-drive.mp4" type="video/mp4" />
              </video>
            ) : (
              <canvas
                ref={canvasRef}
                data-testid="drive-canvas"
                aria-label="Покадровый проезд BMW и Porsche при прокрутке страницы"
                className="relative z-10 block h-full w-full"
              />
            )}
          </div>

          <div className="space-y-3">
            <div className="h-[2px] w-full overflow-hidden bg-[#eef2f8]/[0.09]">
              <div
                ref={progressBarRef}
                style={{ transform: isReduced ? "scaleX(0.4)" : "scaleX(0)" }}
                className="h-full w-full origin-left bg-[#2563eb]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
              {ACTS.map((act) => {
                const isCurrent = !videoMode && activeAct === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleJumpToAct(act.progress, act.id)}
                    className={`flex items-center gap-2.5 rounded-[8px] border px-3 py-2 text-left text-[12px] transition-colors ${
                      isCurrent
                        ? "border-[#2563eb]/70 bg-[#141b24] text-[#eef2f8]"
                        : "border-[#eef2f8]/[0.08] bg-transparent text-[#6c7a90] hover:border-[#eef2f8]/[0.16] hover:text-[#98a4b8]"
                    }`}
                  >
                    <span
                      className={`font-mono-tabular ${
                        isCurrent ? "text-[#7aa7ff]" : "text-[#6c7a90]"
                      }`}
                    >
                      {act.code}
                    </span>
                    <span className="truncate font-medium">{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
