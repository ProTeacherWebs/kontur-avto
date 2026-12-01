"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Gauge,
  Play,
  Ticket,
  Trophy,
  X,
} from "@phosphor-icons/react";
import { dispatchPrefillBooking } from "@/lib/assistant-events";
import {
  DISCOUNT_TIERS,
  getDiscountReward,
  getRoadSpeed,
  getSecondsToNextBoost,
  getSpeedLevel,
  type DiscountReward,
} from "@/lib/gift-game";

const CANVAS_W = 360;
const CANVAS_H = 480;
const ROAD_LEFT = 36;
const ROAD_RIGHT = 324;
const ROAD_WIDTH = ROAD_RIGHT - ROAD_LEFT;
const LANE_WIDTH = ROAD_WIDTH / 3;
const CAR_Y = 392;
const CAR_WIDTH = 44;
const CAR_HEIGHT = 76;
const CAR_HIT_HW = 16;
const CAR_HIT_HH = 30;
const GIFT_STORAGE_KEY = "kontur_gift_discount_v1";
const GIFT_STORAGE_EVENT = "kontur:gift-storage";

type GamePhase = "idle" | "playing" | "gameover";
type ObstacleKind = "barrier" | "cone" | "barrel";

interface Obstacle {
  id: number;
  lane: 0 | 1 | 2;
  y: number;
  width: number;
  height: number;
  kind: ObstacleKind;
  passed: boolean;
}

interface StoredReward extends DiscountReward {
  score: number;
}

interface HudSnapshot {
  score: number;
  elapsed: number;
  speedLevel: number;
  secondsToBoost: number;
}

interface EngineState {
  phase: GamePhase;
  targetLane: 0 | 1 | 2;
  carX: number;
  tilt: number;
  elapsed: number;
  distanceScore: number;
  dodgeBonus: number;
  roadOffset: number;
  speedLevel: number;
  bannerTimer: number;
  spawnTimer: number;
  firstSpawnPending: boolean;
  nextObstacleId: number;
  obstacles: Obstacle[];
  crashX: number;
  crashY: number;
}

function laneCenter(lane: 0 | 1 | 2): number {
  return ROAD_LEFT + LANE_WIDTH * lane + LANE_WIDTH / 2;
}

function createInitialEngineState(): EngineState {
  return {
    phase: "idle",
    targetLane: 1,
    carX: laneCenter(1),
    tilt: 0,
    elapsed: 0,
    distanceScore: 0,
    dodgeBonus: 0,
    roadOffset: 0,
    speedLevel: 1,
    bannerTimer: 0,
    spawnTimer: 0.24,
    firstSpawnPending: true,
    nextObstacleId: 1,
    obstacles: [],
    crashX: laneCenter(1),
    crashY: CAR_Y,
  };
}

function subscribeStoredReward(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(GIFT_STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(GIFT_STORAGE_EVENT, handler);
  };
}

function getStoredRewardRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(GIFT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveRewardToStorage(reward: StoredReward) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GIFT_STORAGE_KEY, JSON.stringify(reward));
    window.dispatchEvent(new Event(GIFT_STORAGE_EVENT));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

function drawTrackAndSpeedLines(
  ctx: CanvasRenderingContext2D,
  engine: EngineState,
) {
  ctx.fillStyle = "#080b10";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Road deck
  ctx.fillStyle = "#0e131b";
  ctx.fillRect(ROAD_LEFT, 0, ROAD_WIDTH, CANVAS_H);

  // Subtle asphalt grain bands
  const bandStep = 64;
  const bandOffset = engine.roadOffset % (bandStep * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.015)";
  for (let y = -bandStep * 2 + bandOffset; y < CANVAS_H; y += bandStep * 2) {
    ctx.fillRect(ROAD_LEFT, y, ROAD_WIDTH, bandStep);
  }

  // Shoulders & cobalt service lane borders
  ctx.fillStyle = "#162030";
  ctx.fillRect(ROAD_LEFT - 4, 0, 4, CANVAS_H);
  ctx.fillRect(ROAD_RIGHT, 0, 4, CANVAS_H);

  ctx.fillStyle =
    engine.speedLevel >= 2
      ? "rgba(59, 130, 246, 0.65)"
      : "rgba(37, 99, 235, 0.42)";
  ctx.fillRect(ROAD_LEFT, 0, 2, CANVAS_H);
  ctx.fillRect(ROAD_RIGHT - 2, 0, 2, CANVAS_H);

  // Dashed lane separators
  const dashPeriod = 54;
  const dashOffset = engine.roadOffset % dashPeriod;
  ctx.fillStyle = "rgba(238, 242, 248, 0.24)";
  for (let lane = 1; lane <= 2; lane++) {
    const x = ROAD_LEFT + LANE_WIDTH * lane - 1.5;
    for (let y = -dashPeriod + dashOffset; y < CANVAS_H; y += dashPeriod) {
      ctx.fillRect(x, y, 3, 28);
    }
  }

  // Side wind lines as speed escalates (level >= 2)
  if (engine.speedLevel >= 2) {
    const streakPeriod = 84;
    const streakOffset = (engine.roadOffset * 1.35) % streakPeriod;
    ctx.fillStyle =
      engine.speedLevel >= 3
        ? "rgba(122, 167, 255, 0.32)"
        : "rgba(122, 167, 255, 0.18)";
    for (let y = -streakPeriod + streakOffset; y < CANVAS_H; y += streakPeriod) {
      ctx.fillRect(14, y, 2, 34);
      ctx.fillRect(CANVAS_W - 16, y + 20, 2, 34);
    }
  }
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle) {
  const x = laneCenter(obs.lane);
  const y = obs.y;
  const hw = obs.width / 2;
  const hh = obs.height / 2;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
  ctx.beginPath();
  ctx.roundRect(-hw + 2, -hh + 4, obs.width, obs.height, 6);
  ctx.fill();

  if (obs.kind === "barrier") {
    ctx.fillStyle = "#1a2230";
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, obs.width, obs.height, 5);
    ctx.fill();

    ctx.strokeStyle = "rgba(238, 242, 248, 0.26)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Diagonal high-contrast warning stripes
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-hw + 3, -hh + 3, obs.width - 6, obs.height - 6, 3);
    ctx.clip();
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-hw, -hh, obs.width, obs.height);
    ctx.fillStyle = "#eef2f8";
    for (let sx = -obs.width; sx < obs.width; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, -hh);
      ctx.lineTo(sx + 8, -hh);
      ctx.lineTo(sx - 4, hh);
      ctx.lineTo(sx - 12, hh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Marker LEDs
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(-hw + 4, -2, 4, 4);
    ctx.fillRect(hw - 8, -2, 4, 4);
  } else if (obs.kind === "barrel") {
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, obs.width, obs.height, 8);
    ctx.fill();

    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-hw + 5, -4, obs.width - 10, 8);
    ctx.fillStyle = "#eef2f8";
    ctx.fillRect(-hw + 8, -1.5, obs.width - 16, 3);
  } else {
    // High-visibility technical pylon
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, obs.width, obs.height, 6);
    ctx.fill();

    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(0, 0, hw - 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#eef2f8";
    ctx.beginPath();
    ctx.arc(0, 0, hw - 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlayerCar(ctx: CanvasRenderingContext2D, engine: EngineState) {
  ctx.save();
  ctx.translate(engine.carX, CAR_Y);
  ctx.rotate(engine.tilt);

  const hw = CAR_WIDTH / 2;
  const hh = CAR_HEIGHT / 2;

  // Headlight beams forward
  const beamGradL = ctx.createLinearGradient(-hw + 6, -hh, -hw - 10, -hh - 105);
  beamGradL.addColorStop(0, "rgba(219, 234, 254, 0.34)");
  beamGradL.addColorStop(1, "rgba(219, 234, 254, 0)");
  ctx.fillStyle = beamGradL;
  ctx.beginPath();
  ctx.moveTo(-hw + 4, -hh + 2);
  ctx.lineTo(-hw - 16, -hh - 105);
  ctx.lineTo(-4, -hh - 105);
  ctx.lineTo(-hw + 12, -hh + 2);
  ctx.closePath();
  ctx.fill();

  const beamGradR = ctx.createLinearGradient(hw - 6, -hh, hw + 10, -hh - 105);
  beamGradR.addColorStop(0, "rgba(219, 234, 254, 0.34)");
  beamGradR.addColorStop(1, "rgba(219, 234, 254, 0)");
  ctx.fillStyle = beamGradR;
  ctx.beginPath();
  ctx.moveTo(hw - 12, -hh + 2);
  ctx.lineTo(4, -hh - 105);
  ctx.lineTo(hw + 16, -hh - 105);
  ctx.lineTo(hw - 4, -hh + 2);
  ctx.closePath();
  ctx.fill();

  // Chassis shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
  ctx.beginPath();
  ctx.roundRect(-hw + 2, -hh + 5, CAR_WIDTH, CAR_HEIGHT, 11);
  ctx.fill();

  // Four wheels
  ctx.fillStyle = "#06080c";
  ctx.fillRect(-hw - 2, -hh + 11, 5, 16);
  ctx.fillRect(hw - 3, -hh + 11, 5, 16);
  ctx.fillRect(-hw - 2, hh - 27, 5, 16);
  ctx.fillRect(hw - 3, hh - 27, 5, 16);

  // Side mirrors
  ctx.fillStyle = "#475569";
  ctx.fillRect(-hw - 4, -hh + 25, 4, 7);
  ctx.fillRect(hw, -hh + 25, 4, 7);

  // Graphite metallic body
  const bodyGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
  bodyGrad.addColorStop(0, "#475569");
  bodyGrad.addColorStop(0.5, "#334155");
  bodyGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, CAR_WIDTH, CAR_HEIGHT, 10);
  ctx.fill();

  ctx.strokeStyle = "rgba(238, 242, 248, 0.32)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Center racing cobalt accent stripe
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(-3.5, -hh + 4, 7, 19);

  // Hood lines
  ctx.strokeStyle = "rgba(238, 242, 248, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-10, -hh + 6);
  ctx.lineTo(-7, -hh + 22);
  ctx.moveTo(10, -hh + 6);
  ctx.lineTo(7, -hh + 22);
  ctx.stroke();

  // Windshield
  ctx.fillStyle = "#090d14";
  ctx.beginPath();
  ctx.roundRect(-hw + 5, -hh + 23, CAR_WIDTH - 10, 15, 4);
  ctx.fill();

  // Cabin roof
  ctx.fillStyle = "#2b374a";
  ctx.beginPath();
  ctx.roundRect(-hw + 6, -hh + 37, CAR_WIDTH - 12, 20, 4);
  ctx.fill();

  // Rear glass
  ctx.fillStyle = "#090d14";
  ctx.beginPath();
  ctx.roundRect(-hw + 6, hh - 20, CAR_WIDTH - 12, 11, 3);
  ctx.fill();

  // LED headlights
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(-hw + 4, -hh + 1, 9, 3.5);
  ctx.fillRect(hw - 13, -hh + 1, 9, 3.5);

  // Taillights
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(-hw + 4, hh - 4, 10, 3);
  ctx.fillRect(hw - 14, hh - 4, 10, 3);

  ctx.restore();
}

function drawCanvasScene(ctx: CanvasRenderingContext2D, engine: EngineState) {
  drawTrackAndSpeedLines(ctx, engine);

  for (const obs of engine.obstacles) {
    drawObstacle(ctx, obs);
  }

  drawPlayerCar(ctx, engine);

  if (engine.bannerTimer > 0 && engine.phase === "playing") {
    const alpha = Math.min(1, engine.bannerTimer * 1.4);
    ctx.save();
    ctx.fillStyle = `rgba(37, 99, 235, ${alpha * 0.9})`;
    ctx.beginPath();
    ctx.roundRect(CANVAS_W / 2 - 96, 20, 192, 34, 8);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.font = "600 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`СКОРОСТЬ x${engine.speedLevel}`, CANVAS_W / 2, 37);
    ctx.restore();
  }

  if (engine.phase === "gameover") {
    ctx.save();
    const crashGrad = ctx.createRadialGradient(
      engine.crashX,
      engine.crashY - 12,
      4,
      engine.crashX,
      engine.crashY - 12,
      70,
    );
    crashGrad.addColorStop(0, "rgba(239, 68, 68, 0.55)");
    crashGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = crashGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }
}

export function GiftRoadGameWidget() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    elapsed: 0,
    speedLevel: 1,
    secondsToBoost: 10,
  });
  const [copiedCode, setCopiedCode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<EngineState>(createInitialEngineState());
  const rafRef = useRef<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  const storedRaw = useSyncExternalStore(
    subscribeStoredReward,
    getStoredRewardRaw,
    () => null,
  );

  const savedReward = useMemo<StoredReward | null>(() => {
    if (!storedRaw) return null;
    try {
      const parsed = JSON.parse(storedRaw) as StoredReward;
      if (
        parsed &&
        typeof parsed.percent === "number" &&
        typeof parsed.promoCode === "string"
      ) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, [storedRaw]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = CANVAS_W * dpr;
    const targetH = CANVAS_H * dpr;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCanvasScene(ctx, engineRef.current);
  }, []);

  const spawnObstacleRow = useCallback((engine: EngineState) => {
    const kinds: ObstacleKind[] = ["barrier", "cone", "barrel"];
    const lanesToSpawn: Array<0 | 1 | 2> = [];

    if (engine.firstSpawnPending) {
      engine.firstSpawnPending = false;
      lanesToSpawn.push(1);
    } else {
      const doubleLaneChance = engine.speedLevel >= 2 ? 0.55 : 0.35;
      const count = Math.random() < doubleLaneChance ? 2 : 1;
      const pool: Array<0 | 1 | 2> = [0, 1, 2];
      while (lanesToSpawn.length < count && pool.length > 0) {
        const pick = Math.floor(Math.random() * pool.length);
        lanesToSpawn.push(pool.splice(pick, 1)[0]);
      }
    }

    for (const lane of lanesToSpawn) {
      const kind =
        lane === 1 && engine.obstacles.length === 0
          ? "barrier"
          : kinds[Math.floor(Math.random() * kinds.length)];
      const dims =
        kind === "barrier"
          ? { width: 64, height: 24 }
          : kind === "barrel"
            ? { width: 40, height: 34 }
            : { width: 32, height: 32 };

      engine.obstacles.push({
        id: engine.nextObstacleId++,
        lane,
        y: -36,
        width: dims.width,
        height: dims.height,
        kind,
        passed: false,
      });
    }
  }, []);

  const steerLane = useCallback((delta: -1 | 1) => {
    const engine = engineRef.current;
    if (engine.phase !== "playing") return;
    const next = Math.max(0, Math.min(2, engine.targetLane + delta)) as
      | 0
      | 1
      | 2;
    engine.targetLane = next;
  }, []);

  const startGame = useCallback(() => {
    stopLoop();
    const fresh = createInitialEngineState();
    fresh.phase = "playing";
    engineRef.current = fresh;
    setCopiedCode(false);
    setPhase("playing");
    setHud({
      score: 0,
      elapsed: 0,
      speedLevel: 1,
      secondsToBoost: 10,
    });
    renderCanvas();

    let lastTime = performance.now();
    let lastHudSync = 0;

    const tick = (now: number) => {
      const engine = engineRef.current;
      if (engine.phase !== "playing") return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      engine.elapsed += dt;
      const nextLevel = getSpeedLevel(engine.elapsed);
      if (nextLevel > engine.speedLevel) {
        engine.speedLevel = nextLevel;
        engine.bannerTimer = 1.6;
      }
      if (engine.bannerTimer > 0) {
        engine.bannerTimer = Math.max(0, engine.bannerTimer - dt);
      }

      const roadSpeed = getRoadSpeed(engine.speedLevel);
      engine.roadOffset += roadSpeed * dt;
      engine.distanceScore += dt * (12 + (engine.speedLevel - 1) * 4);

      const desiredX = laneCenter(engine.targetLane);
      const prevX = engine.carX;
      engine.carX += (desiredX - engine.carX) * Math.min(1, dt * 16);
      const vx = (engine.carX - prevX) / Math.max(dt, 0.001);
      engine.tilt = Math.max(-0.22, Math.min(0.22, vx * 0.00038));

      engine.spawnTimer -= dt;
      if (engine.spawnTimer <= 0) {
        spawnObstacleRow(engine);
        const gapPx = Math.max(176, 236 - (engine.speedLevel - 1) * 10);
        engine.spawnTimer = gapPx / roadSpeed;
      }

      let collided = false;
      const survivors: Obstacle[] = [];

      for (const obs of engine.obstacles) {
        obs.y += roadSpeed * dt;

        if (!obs.passed && obs.y - obs.height / 2 > CAR_Y + CAR_HIT_HH) {
          obs.passed = true;
          engine.dodgeBonus += 25;
        }

        const obsX = laneCenter(obs.lane);
        const overlapX =
          Math.abs(engine.carX - obsX) < CAR_HIT_HW + obs.width * 0.42;
        const overlapY =
          Math.abs(CAR_Y - obs.y) < CAR_HIT_HH + obs.height * 0.42;

        if (overlapX && overlapY) {
          collided = true;
          engine.crashX = engine.carX;
          engine.crashY = CAR_Y;
        }

        if (obs.y < CANVAS_H + 60) {
          survivors.push(obs);
        }
      }
      engine.obstacles = survivors;

      const totalScore = Math.floor(engine.distanceScore + engine.dodgeBonus);

      if (collided) {
        engine.phase = "gameover";
        renderCanvas();
        const finalReward = getDiscountReward(totalScore);
        saveRewardToStorage({ ...finalReward, score: totalScore });
        setHud({
          score: totalScore,
          elapsed: engine.elapsed,
          speedLevel: engine.speedLevel,
          secondsToBoost: getSecondsToNextBoost(engine.elapsed),
        });
        setPhase("gameover");
        return;
      }

      renderCanvas();

      if (now - lastHudSync >= 100) {
        lastHudSync = now;
        setHud({
          score: totalScore,
          elapsed: engine.elapsed,
          speedLevel: engine.speedLevel,
          secondsToBoost: getSecondsToNextBoost(engine.elapsed),
        });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [renderCanvas, spawnObstacleRow, stopLoop]);

  const handleCloseModal = useCallback(() => {
    stopLoop();
    engineRef.current = createInitialEngineState();
    setPhase("idle");
    setOpen(false);
  }, [stopLoop]);

  const handleOpenModal = useCallback(() => {
    engineRef.current = createInitialEngineState();
    setPhase("idle");
    setCopiedCode(false);
    setHud({
      score: 0,
      elapsed: 0,
      speedLevel: 1,
      secondsToBoost: 10,
    });
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    renderCanvas();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseModal();
        return;
      }
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        steerLane(-1);
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        steerLane(1);
      } else if (
        (e.code === "Space" || e.code === "Enter") &&
        engineRef.current.phase !== "playing"
      ) {
        e.preventDefault();
        startGame();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopLoop();
    };
  }, [open, handleCloseModal, renderCanvas, startGame, steerLane, stopLoop]);

  const currentReward = useMemo(() => getDiscountReward(hud.score), [hud.score]);

  function handleApplyDiscount() {
    const reward = getDiscountReward(hud.score);
    saveRewardToStorage({ ...reward, score: hud.score });
    dispatchPrefillBooking({
      carModel: "",
      comment: `Промокод ${reward.promoCode}: скидка ${reward.percent}% из мини-игры (результат ${hud.score} очков)`,
    });
    handleCloseModal();
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function handleCopyPromo() {
    try {
      await navigator.clipboard.writeText(currentReward.promoCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  }

  function handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    swipeStartXRef.current = e.clientX;
  }

  function handleCanvasPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    const startX = swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (engineRef.current.phase !== "playing") return;

    if (startX !== null) {
      const dx = e.clientX - startX;
      if (Math.abs(dx) >= 24) {
        steerLane(dx < 0 ? -1 : 1);
        return;
      }
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    steerLane(relX < rect.width / 2 ? -1 : 1);
  }

  return (
    <>
      <div className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6">
        <button
          type="button"
          onClick={handleOpenModal}
          data-testid="gift-game-trigger"
          aria-label="Открыть мини-игру и выиграть скидку 5, 10 или 15 процентов"
          className="group inline-flex min-h-[56px] items-center gap-2.5 rounded-[14px] border border-[#eef2f8]/[0.18] bg-[#141b24] px-2.5 py-1.5 text-left text-[#eef2f8] shadow-[0_14px_36px_rgba(0,0,0,0.55)] transition-colors duration-150 hover:border-[#2563eb] hover:bg-[#1c2533] sm:min-h-[72px] sm:gap-3.5 sm:px-4 sm:py-2.5"
        >
          <span className="relative flex h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-[#eef2f8]/[0.14] bg-[#0e131a] sm:h-14 sm:w-14">
            <Image
              src="/images/gift-bonus.png"
              alt="Подарок от Контур Авто со скидкой до 15%"
              width={64}
              height={64}
              loading="eager"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          </span>

          <span className="font-mono-tabular rounded-[6px] bg-[#2563eb]/25 px-2 py-1 text-[12px] font-medium text-[#7aa7ff] sm:hidden">
            {savedReward ? `-${savedReward.percent}%` : "-15%"}
          </span>

          <span className="hidden min-w-0 flex-col sm:flex">
            <span className="truncate text-[15px] font-medium leading-tight text-[#eef2f8]">
              {savedReward
                ? `Ваша скидка ${savedReward.percent}%`
                : "Забрать подарок"}
            </span>
            <span className="font-mono-tabular mt-1 truncate text-[12px] leading-tight text-[#98a4b8]">
              {savedReward
                ? `Промокод ${savedReward.promoCode}`
                : "Мини-игра: скидка 5, 10 или 15%"}
            </span>
          </span>

          <span className="font-mono-tabular hidden shrink-0 items-center rounded-[8px] border border-[#2563eb]/45 bg-[#2563eb]/20 px-2.5 py-1 text-[12px] font-medium text-[#7aa7ff] sm:inline-flex">
            {savedReward ? `-${savedReward.percent}%` : "до -15%"}
          </span>
        </button>
      </div>

      {open && (
        <div
          data-testid="gift-game-modal"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Мини-игра заезд за скидкой"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#06080c]/85 p-3 backdrop-blur-sm sm:p-4"
        >
          <div className="relative flex max-h-[95dvh] w-full max-w-[540px] flex-col overflow-y-auto rounded-[16px] border border-[#eef2f8]/[0.14] bg-[#0e131a] p-4 shadow-[0_24px_64px_rgba(0,0,0,0.75)] sm:max-w-[580px] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[#7aa7ff]">
                  Бонусный заезд
                </p>
                <h3 className="font-display mt-0.5 text-[20px] font-medium tracking-[-0.02em] text-[#eef2f8] sm:text-[22px]">
                  Обгони пробки и забери скидку
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Закрыть мини-игру"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#eef2f8]/[0.12] bg-[#141b24] text-[#98a4b8] transition-colors hover:border-[#eef2f8]/30 hover:text-[#eef2f8]"
              >
                <X size={17} weight="regular" />
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              <div className="rounded-[10px] border border-[#eef2f8]/[0.08] bg-[#141b24] px-3 py-2.5">
                <span className="block text-[11px] text-[#6c7a90]">Очки</span>
                <span
                  data-testid="game-hud-score"
                  className="font-mono-tabular text-[18px] font-semibold text-[#eef2f8]"
                >
                  {hud.score}
                </span>
              </div>

              <div className="rounded-[10px] border border-[#eef2f8]/[0.08] bg-[#141b24] px-3 py-2.5">
                <span className="block text-[11px] text-[#6c7a90]">
                  Скорость
                </span>
                <span
                  data-testid="game-hud-speed"
                  className="font-mono-tabular flex items-center gap-1 text-[18px] font-semibold text-[#7aa7ff]"
                >
                  <Gauge size={15} weight="regular" />
                  <span>x{hud.speedLevel}</span>
                </span>
              </div>

              <div className="rounded-[10px] border border-[#eef2f8]/[0.08] bg-[#141b24] px-3 py-2.5">
                <span className="block text-[11px] text-[#6c7a90]">
                  Ускорение
                </span>
                <span className="font-mono-tabular text-[18px] font-semibold text-[#eef2f8]">
                  {phase === "playing" ? `${hud.secondsToBoost}с` : "10с"}
                </span>
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {DISCOUNT_TIERS.map((tier) => {
                const active = currentReward.percent === tier.percent;
                return (
                  <div
                    key={tier.percent}
                    className={`rounded-[8px] border px-2.5 py-1.5 text-center text-[12px] transition-colors ${
                      active
                        ? "border-[#2563eb] bg-[#2563eb]/20 text-[#eef2f8]"
                        : "border-[#eef2f8]/[0.08] bg-[#141b24]/60 text-[#6c7a90]"
                    }`}
                  >
                    <span className="font-mono-tabular font-semibold">
                      {tier.percent}%
                    </span>{" "}
                    <span className="font-mono-tabular">
                      ({tier.minScore}+)
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="relative mt-3.5 mx-auto aspect-[3/4] w-full max-w-[min(440px,calc(58dvh*0.75))] overflow-hidden rounded-[12px] border border-[#eef2f8]/[0.14] bg-[#080b10]">
              <canvas
                ref={canvasRef}
                data-testid="gift-game-canvas"
                onPointerDown={handleCanvasPointerDown}
                onPointerUp={handleCanvasPointerUp}
                aria-label="Игровое поле заезда"
                className="block h-full w-full touch-none select-none"
              />

              {phase === "idle" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090c10]/78 p-6 text-center backdrop-blur-[2px]">
                  <div className="rounded-[10px] border border-[#2563eb]/40 bg-[#141b24]/95 px-3.5 py-1.5 text-[12px] font-medium text-[#7aa7ff]">
                    Ускорение каждые 10 секунд
                  </div>
                  <p className="mt-3.5 max-w-[30ch] text-[14px] leading-[1.55] text-[#eef2f8]">
                    Уводите автомобиль в свободную полосу и набирайте очки.
                    После столкновения получите гарантированную скидку 5%, 10%
                    или 15%.
                  </p>
                  <p className="mt-2.5 text-[12px] text-[#98a4b8]">
                    Управление: клавиши A / D, стрелки или нажатие по экрану
                  </p>
                  <button
                    type="button"
                    data-testid="game-start-btn"
                    onClick={startGame}
                    className="mt-5 inline-flex h-12 items-center gap-2 rounded-[10px] bg-[#2563eb] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#3b82f6]"
                  >
                    <Play size={17} weight="fill" />
                    <span>Начать заезд</span>
                  </button>
                </div>
              )}

              {phase === "gameover" && (
                <div
                  data-testid="game-over-panel"
                  className="absolute inset-0 flex flex-col items-center justify-center bg-[#090c10]/88 p-6 text-center backdrop-blur-[3px]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2563eb]/50 bg-[#2563eb]/20 text-[#7aa7ff]">
                    <Trophy size={22} weight="regular" />
                  </span>
                  <h4 className="font-display mt-3 text-[20px] font-medium text-[#eef2f8]">
                    Заезд завершён
                  </h4>
                  <p className="font-mono-tabular mt-1 text-[13px] text-[#98a4b8]">
                    Счёт: {hud.score} очков, скорость x{hud.speedLevel}
                  </p>

                  <div className="mt-4 w-full max-w-[320px] rounded-[12px] border border-[#2563eb]/60 bg-[#141b24] p-4">
                    <div
                      data-testid="game-discount-badge"
                      className="flex items-center justify-center gap-2 text-[22px] font-semibold text-[#eef2f8]"
                    >
                      <Ticket
                        size={22}
                        weight="regular"
                        className="text-[#7aa7ff]"
                      />
                      <span>Скидка {currentReward.percent}%</span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-center gap-2">
                      <span className="font-mono-tabular rounded-[6px] border border-[#eef2f8]/[0.14] bg-[#090c10] px-3 py-1 text-[14px] font-medium text-[#7aa7ff]">
                        {currentReward.promoCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyPromo}
                        aria-label="Скопировать промокод"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#eef2f8]/[0.12] bg-[#1c2533] text-[#eef2f8] transition-colors hover:border-[#2563eb]"
                      >
                        {copiedCode ? (
                          <Check size={14} weight="regular" />
                        ) : (
                          <Copy size={14} weight="regular" />
                        )}
                      </button>
                    </div>

                    {currentReward.nextTierPercent && (
                      <p className="mt-2.5 text-[12px] text-[#98a4b8]">
                        До скидки {currentReward.nextTierPercent}% не хватило{" "}
                        {currentReward.pointsToNextTier} очков
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex w-full max-w-[320px] flex-col gap-2">
                    <button
                      type="button"
                      data-testid="game-apply-discount"
                      onClick={handleApplyDiscount}
                      className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-[#2563eb] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#3b82f6]"
                    >
                      Применить скидку к записи
                    </button>
                    <button
                      type="button"
                      data-testid="game-restart-btn"
                      onClick={startGame}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#eef2f8]/[0.14] bg-[#141b24] px-4 text-[14px] font-medium text-[#eef2f8] transition-colors hover:border-[#2563eb]"
                    >
                      <ArrowCounterClockwise size={16} weight="regular" />
                      <span>Сыграть ещё раз</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="game-move-left"
                onClick={() => steerLane(-1)}
                disabled={phase !== "playing"}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-[#eef2f8]/[0.14] bg-[#141b24] text-[14px] font-medium text-[#eef2f8] transition-colors hover:border-[#2563eb] active:bg-[#1c2533] disabled:opacity-45"
              >
                <ArrowLeft size={17} weight="regular" />
                <span>Влево</span>
              </button>
              <button
                type="button"
                data-testid="game-move-right"
                onClick={() => steerLane(1)}
                disabled={phase !== "playing"}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-[#eef2f8]/[0.14] bg-[#141b24] text-[14px] font-medium text-[#eef2f8] transition-colors hover:border-[#2563eb] active:bg-[#1c2533] disabled:opacity-45"
              >
                <span>Вправо</span>
                <ArrowRight size={17} weight="regular" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
