export const SPEED_STEP_SECONDS = 10;
export const BASE_ROAD_SPEED = 290;
export const SPEED_INCREMENT = 65;
export const MAX_ROAD_SPEED = 745;

export interface DiscountTier {
  percent: 5 | 10 | 15;
  promoCode: string;
  minScore: number;
  maxScore: number | null;
}

export interface DiscountReward {
  percent: 5 | 10 | 15;
  promoCode: string;
  nextTierPercent: 10 | 15 | null;
  pointsToNextTier: number;
}

export const DISCOUNT_TIERS: readonly DiscountTier[] = [
  { percent: 5, promoCode: "KONTUR5", minScore: 0, maxScore: 199 },
  { percent: 10, promoCode: "KONTUR10", minScore: 200, maxScore: 499 },
  { percent: 15, promoCode: "KONTUR15", minScore: 500, maxScore: null },
] as const;

export function getSpeedLevel(elapsedSeconds: number): number {
  return Math.floor(Math.max(0, elapsedSeconds) / SPEED_STEP_SECONDS) + 1;
}

export function getRoadSpeed(level: number): number {
  const safeLevel = Math.max(1, level);
  return Math.min(
    MAX_ROAD_SPEED,
    BASE_ROAD_SPEED + (safeLevel - 1) * SPEED_INCREMENT,
  );
}

export function getSecondsToNextBoost(elapsedSeconds: number): number {
  const safeElapsed = Math.max(0, elapsedSeconds);
  const remainder = safeElapsed % SPEED_STEP_SECONDS;
  const remaining = Math.ceil(SPEED_STEP_SECONDS - remainder);
  return remaining <= 0 ? SPEED_STEP_SECONDS : remaining;
}

export function getDiscountReward(score: number): DiscountReward {
  const safeScore = Math.max(0, Math.floor(score));

  if (safeScore >= 500) {
    return {
      percent: 15,
      promoCode: "KONTUR15",
      nextTierPercent: null,
      pointsToNextTier: 0,
    };
  }

  if (safeScore >= 200) {
    return {
      percent: 10,
      promoCode: "KONTUR10",
      nextTierPercent: 15,
      pointsToNextTier: 500 - safeScore,
    };
  }

  return {
    percent: 5,
    promoCode: "KONTUR5",
    nextTierPercent: 10,
    pointsToNextTier: 200 - safeScore,
  };
}
