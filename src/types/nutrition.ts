/**
 * Core domain types for onboarding, nutrition calculations, AI plate analysis,
 * meal logging, and streak tracking.
 */

export type Sex = 'male' | 'female' | 'unspecified';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';

export type Goal = 'lose' | 'maintain' | 'gain';

export type Units = 'metric' | 'imperial';

export type DietStyle =
  | 'no_preference'
  | 'vegetarian'
  | 'non_veg'
  | 'halal'
  | 'eggetarian'
  | 'vegan';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MealSource = 'camera' | 'gallery' | 'text' | 'quick_add';

export type OilLevel = 'light' | 'normal' | 'heavy';

export type PortionSize = 'small' | 'medium' | 'large';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface MacroTargets {
  calorieTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
}

export interface OnboardingDraft extends MacroTargets {
  isAdultConfirmed: boolean;
  units: Units;
  sex: Sex;
  birthDate: string; // YYYY-MM-DD
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  paceKgPerWeek: number;
  dietStyle?: DietStyle;
  isCustomTarget: boolean;
}

export interface UserProfile extends OnboardingDraft {
  id: string;
  clerkUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface NutritionPlanResult extends MacroTargets {
  bmr: number;
  tdee: number;
  recommendedCalorieTarget: number;
  minCalorieFloor: number;
  clampedPaceKgPerWeek: number;
  isBelowFloorWarning: boolean;
}

export interface MacroTotals {
  kcalLow: number;
  kcalHigh: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface AnalyzedFoodItem {
  name: string;
  quantity: number;
  unit: string;
  grams: number;
  kcalLow: number;
  kcalHigh: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  oilTsp: number;
  confidence: ConfidenceLevel;
}

export interface AnalyzeResponse {
  items: AnalyzedFoodItem[];
  notes: string | null;
  clarifyingQuestion: string | null;
}

export interface EditableMealItem extends MacroTotals {
  id?: string;
  name: string;
  quantity: number;
  unit: string;
  grams: number;
  baseKcalLow: number;
  baseKcalHigh: number;
  baseProteinG: number;
  baseCarbsG: number;
  baseFatG: number;
  baseOilTsp: number;
  portionMultiplier: number;
  oilLevel: OilLevel;
  confidence: ConfidenceLevel;
  sortOrder: number;
}

export interface MealRecord {
  id: string;
  loggedOn: string; // Local calendar date YYYY-MM-DD
  loggedAt: string; // ISO timestamp
  mealType: MealType;
  source: MealSource;
  notes: string | null;
  clarifyingQuestion: string | null;
  totalKcalLow: number;
  totalKcalHigh: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  items: EditableMealItem[];
}

export type DishCategory =
  | 'breads'
  | 'dal_legumes'
  | 'sabzi_veg'
  | 'protein_curry'
  | 'rice_biryani'
  | 'sides_snacks'
  | 'beverages';

export interface QuickAddDish extends MacroTotals {
  id: string;
  name: string;
  category: DishCategory;
  defaultQuantity: number;
  unit: string;
  grams: number;
  oilTsp: number;
  isCountable: boolean;
}
