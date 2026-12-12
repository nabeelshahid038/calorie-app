import type {
  ActivityLevel,
  ConfidenceLevel,
  Goal,
  OilLevel,
  PortionSize,
  Sex,
} from '@/types/nutrition';

/**
 * Single source of truth for Mifflin-St Jeor, safety limits, deterministic
 * portion/oil math, streak windowing, and API payload caps.
 */

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

/** 0.5 kg/week ≈ 550 kcal/day energy delta (1,100 kcal/day per 1.0 kg/week). */
export const KCAL_PER_HALF_KG_WEEK = 550;
export const KCAL_PER_KG_WEEK = KCAL_PER_HALF_KG_WEEK * 2;

/** Maximum allowed weight change pace (kg/week). */
export const MAX_PACE_KG_PER_WEEK = 0.75;

/** Minimum safe adult daily calorie floors by sex. */
export const MIN_CALORIE_FLOORS: Record<Sex, number> = {
  female: 1200,
  male: 1500,
  unspecified: 1500,
};

/** Minimum adult age enforced on both client onboarding and server profile API. */
export const MIN_ADULT_AGE = 18;

/** Protein target in grams per kilogram of body weight by goal. */
export const PROTEIN_G_PER_KG: Record<Goal, number> = {
  lose: 1.6,
  maintain: 1.2,
  gain: 1.6,
};

/** Target share of daily calories from dietary fat (25–30% range). */
export const FAT_CALORIE_SHARE = 0.275;
export const FAT_CALORIE_SHARE_MIN = 0.25;
export const FAT_CALORIE_SHARE_MAX = 0.3;

export const KCAL_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const;

/** Deterministic portion scaling factors for non-countable dishes. */
export const PORTION_MULTIPLIERS: Record<PortionSize, number> = {
  small: 0.75,
  medium: 1.0,
  large: 1.25,
};

/** Deterministic oil/ghee adjustment in teaspoons per oily dish. */
export const OIL_LEVEL_DELTA_TSP: Record<OilLevel, number> = {
  light: -1.0,
  normal: 0,
  heavy: 1.5,
};

/** Approximate nutrition per teaspoon of cooking oil or ghee. */
export const OIL_KCAL_PER_TSP = 40;
export const OIL_FAT_G_PER_TSP = 4.5;

/** Extra +/- band applied to calorie range when AI confidence is medium/low. */
export const CONFIDENCE_RANGE_WIDENING: Record<ConfidenceLevel, number> = {
  high: 0,
  medium: 0.05,
  low: 0.12,
};

/** Forgiving logging streak parameters. */
export const STREAK_WINDOW_DAYS = 7;
export const STREAK_MAX_MISSED_IN_WINDOW = 1;
export const HOME_HISTORY_DAYS = 14;

/** Per-user daily Gemini scan cap and request payload limits. */
export const MAX_DAILY_SCANS = 20;

export const ANALYZE_LIMITS = {
  maxImageDecodedBytes: 4 * 1024 * 1024,
  maxImageBase64Length: 5_500_000,
  maxTextLength: 500,
  allowedImageMimeTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
} as const;

export const PROFILE_BOUNDS = {
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 30, max: 300 },
  calorieTarget: { min: 800, max: 6000 },
  macroG: { min: 0, max: 1000 },
} as const;
