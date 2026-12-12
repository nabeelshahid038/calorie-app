# AI Calorie Tracker for Home-Cooked South Asian Food — Implementation Plan

## 1. Architecture & Guardrails

- **Platforms:** iOS and Android only (Expo SDK 58, Expo Router, strict TypeScript). No web app UI (landing/privacy/terms pages are separate static pages).
- **Backend:** Expo Router API routes (`src/app/api/*+api.ts`), following Expo's current API routes and origin configuration docs for native/production builds.
- **Auth & Ownership Enforcement:** Every API route (except the temporary `/api/health` smoke check) verifies the Clerk JWT (`clerk_user_id` from `sub`). **Every** database read, `POST`, `PATCH`, and `DELETE` on `profiles`, `meals`, `meal_items`, and `daily_scan_usage` must filter by the verified `clerk_user_id` (`WHERE clerk_user_id = <token user>`).
- **Input & AI Validation (`zod`):**
  - Validate **all** API request bodies (`POST/PATCH /api/profile`, `POST/PATCH /api/meals`, `POST /api/analyze`) with `zod`, including strict numeric ranges (e.g., height `100–250 cm`, weight `30–300 kg`, quantities, multipliers) and enums.
  - Validate `/api/analyze` payload limits: **exactly one** of image (`imageBase64` + `mimeType`) or `text` (XOR); allowed `mimeType`s `image/jpeg`, `image/png`, `image/webp` only; max image size `<= 4 MB` decoded (`<= 5.5 MB` base64); max text length `500` chars.
  - Parse Gemini JSON output with `zod`; retry once on malformed/invalid JSON, and return a clean HTTP `502` error if it still fails.
- **Server-Side Totals & Age Enforcement:**
  - `POST /api/meals` and `PATCH /api/meals/[id]` ignore client-submitted totals and recompute adjusted items + meal totals (`total_kcal_low`, `total_kcal_high`, `total_protein_g`, `total_carbs_g`, `total_fat_g`) on the server using shared `src/lib/nutrition.ts`.
  - Check `age >= 18` server-side from `birth_date` in `/api/profile`, in addition to the client-side 18+ confirmation checkbox.
- **Atomic Daily Scan Cap (`20/day`):**
  - In `POST /api/analyze`, when `MOCK_AI !== 'true'`, increment `daily_scan_usage` **atomically before** calling Gemini using a single upsert (`INSERT ... ON CONFLICT (clerk_user_id, usage_date) DO UPDATE SET scan_count = daily_scan_usage.scan_count + 1, updated_at = now() WHERE daily_scan_usage.scan_count < 20 RETURNING scan_count`). Return HTTP `429` if no row is returned.
  - Use the **server's UTC date** (`YYYY-MM-DD`) for `usage_date` (never a client-supplied date).
  - Skip counting when `MOCK_AI=true`, and count any `zod` retry as part of the same single scan.
  - **Production safeguard:** Ignore `MOCK_AI` when `NODE_ENV === 'production'`, so a leftover setting can never switch off the scan cap on a live server.
- **Secrets:** Stored only in server environment variables (`DATABASE_URL`, `GEMINI_API_KEY`, `CLERK_SECRET_KEY`, `MOCK_AI`). Never placed in `EXPO_PUBLIC_*` variables.
- **No Photo Persistence:** Meal photos are resized on-device (`expo-image-manipulator`), sent to `POST /api/analyze`, forwarded to Gemini (or mocked when `MOCK_AI=true`), and discarded immediately after returning structured JSON. Only structured meal and item rows are stored in Neon Postgres.
- **Code & Workflow Rules (`AGENTS.md`):**
  - Keep every file under 300 lines with strict TypeScript types.
  - Execute one small task per request and update `PROGRESS.md` (`Done / Next / Known bugs`) after each task.

---

## 2. Core Domain Logic (`src/lib/` & `src/constants/`)

- **`src/constants/nutrition-config.ts`** — Single source of truth for tunable constants:
  - Activity multipliers: Sedentary (`1.2`), Light (`1.375`), Moderate (`1.55`), Very Active (`1.725`).
  - Calorie pace: `550 kcal/day` per `0.5 kg/week`; max pace capped at `0.75 kg/week`.
  - Safety floors: `1200 kcal` (female), `1500 kcal` (male or unspecified).
  - Macro defaults: Protein `1.6 g/kg` (lose/gain) or `1.2 g/kg` (maintain), Fat `25–30%` of calories, Carbs = remainder.
  - Deterministic scan adjustments: Portion multipliers (`small = 0.75`, `medium = 1.0`, `large = 1.25`), oil level deltas (`light = -1.0 tsp`, `normal = 0`, `heavy = +1.5 tsp`), oil energy (`40 kcal` and `4.5 g` fat per tsp), and confidence range widening factors.
  - Daily AI scan limit (`MAX_DAILY_SCANS = 20`) and `/api/analyze` payload limits (`MAX_IMAGE_BASE64_BYTES`, `MAX_TEXT_LENGTH = 500`, `ALLOWED_IMAGE_MIME_TYPES`).
- **`src/lib/nutrition.ts`** — Pure TypeScript functions shared by client and server (no AI calls):
  - `calculateMifflinStJeor(...)` -> BMR, TDEE, daily calorie target, protein/carbs/fat grams, and floor/cap validation + gentle warning flags.
  - `calculateAgeFromBirthDate(...)` -> Shared client/server helper for 18+ checks.
  - `recalculateItem(...)` -> Applies portion multiplier (or unit count for rotis/pieces), oil delta (`tsp`), and confidence widening to base AI item values.
  - `recalculateMealTotals(...)` -> Sums `kcal_low`, `kcal_high`, `protein_g`, `carbs_g`, `fat_g` across all items on a plate.
  - `calculateStreak(loggedDates: string[], today: string)` -> Computes consecutive local calendar days (`YYYY-MM-DD`) with `>= 1` meal logged, forgiving up to 1 missed day per rolling 7-day window; today unlogged does not break an active streak.
- **`src/constants/dishes.ts`** — ~30 common South Asian dishes (e.g., roti, chapati, paratha, dal tadka, rajma, chole, bhindi sabzi, aloo gobi, paneer bhurji, chicken curry, biryani, raita, chai) for zero-AI Quick Add.
  - **Accuracy Guardrail:** Mark all initial values as approximate with `// TODO: verify values against USDA / IFCT (India Food Composition Tables)` and verify at least the 10 most common dishes before sharing.

---

## 3. Screens & Navigation Flow (`src/app/`)

```text
app/_layout.tsx (ClerkProvider + Theme + Auth/Profile Gate)
├── (auth)/
│   ├── welcome.tsx        # Intro + "Get Started" -> onboarding, "Already have an account? Sign in" -> auth
│   └── auth.tsx           # Unified "Continue with Google, Apple or Email" (or sign-in/sign-up per Clerk docs)
│                          # Shows Apple button on iOS alongside Google; checks /api/profile after auth
├── (onboarding)/
│   ├── basics.tsx         # 18+ confirmation, units toggle (metric/imperial via locale), sex, birth date
│   ├── body.tsx           # Height, weight, activity level
│   ├── goal.tsx           # Goal (lose/maintain/gain), pace (if lose/gain, max 0.75 kg/wk), diet style
│   └── plan.tsx           # Mifflin-St Jeor target + macros, manual edits within limits, "Reset to recommended"
├── (tabs)/
│   ├── _layout.tsx        # Bottom tabs: Home, Scan, Profile
│   ├── home.tsx           # 14-day date strip, calorie ring (react-native-svg) & macros summary, streak badge,
│   │                      # meals grouped by Breakfast/Lunch/Dinner/Snacks (tap to edit/change slot/delete+undo)
│   └── profile.tsx        # Edit goal/pace/units/targets (with floor/reset), Sign Out, Delete Account,
│                          # Privacy/Terms links, Feedback link, "Estimates only, not medical advice."
└── scan/
    ├── index.tsx          # Camera (primary), Gallery upload, Text fallback ("2 rotis, dal..."), Quick-Add (~30 dishes)
    └── review.tsx         # Multi-item list, whole-plate notes & optional clarifying question, per-item portion &
                           # oil chips, add/remove items, meal slot picker (auto-assigned by time), Save meal
```

### Routing & Sync Rules
1. **Unauthenticated users:** Start at `(auth)/welcome`. Onboarding answers are stored locally in `AsyncStorage` (no credentials).
2. **After Sign-Up / First Sign-In:** If a local onboarding draft exists, `POST /api/profile` with it. Clear `AsyncStorage` **only** after HTTP 2xx confirmation; if sync fails, keep local draft and retry on next launch.
3. **After Sign-In (Returning or New Social Account):** Call `GET /api/profile`.
   - Profile exists -> route to `(tabs)/home`.
   - No profile row (e.g., brand-new Google/Apple account via Sign-In) -> route to `(onboarding)/basics`.

---

## 4. Data Model (Neon Postgres + Drizzle ORM)

### `profiles`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | Default random UUID |
| `clerk_user_id` | `text` UNIQUE NOT NULL | From verified Clerk JWT `sub` |
| `is_adult_confirmed` | `boolean` NOT NULL | Must be `true` |
| `sex` | `text` NOT NULL | `'male' \| 'female' \| 'unspecified'` |
| `birth_date` | `date` NOT NULL | Server validates `age >= 18` |
| `height_cm` | `real` NOT NULL | Stored normalized in cm |
| `weight_kg` | `real` NOT NULL | Stored normalized in kg |
| `activity_level` | `text` NOT NULL | `'sedentary' \| 'light' \| 'moderate' \| 'very_active'` |
| `goal` | `text` NOT NULL | `'lose' \| 'maintain' \| 'gain'` |
| `pace_kg_per_week` | `real` | Nullable; `0` when maintaining, max `0.75` |
| `diet_style` | `text` | Optional (`'vegetarian' \| 'non_veg' \| 'halal' \| ...`) |
| `units` | `text` NOT NULL | `'metric' \| 'imperial'` |
| `calorie_target` | `integer` NOT NULL | Computed or manually customized |
| `protein_target_g` | `integer` NOT NULL | Grams/day |
| `carbs_target_g` | `integer` NOT NULL | Grams/day |
| `fat_target_g` | `integer` NOT NULL | Grams/day |
| `is_custom_target` | `boolean` NOT NULL | `false` by default |
| `created_at` | `timestamp` NOT NULL | Default `now()` |
| `updated_at` | `timestamp` NOT NULL | Default `now()` |

### `meals`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | Default random UUID |
| `clerk_user_id` | `text` NOT NULL (indexed) | Owner; enforced in every `WHERE` clause |
| `logged_on` | `text` NOT NULL (indexed) | Local calendar date `YYYY-MM-DD` computed on device |
| `logged_at` | `timestamp` NOT NULL | Exact device save timestamp |
| `meal_type` | `text` NOT NULL | `'breakfast' \| 'lunch' \| 'dinner' \| 'snack'` |
| `source` | `text` NOT NULL | `'camera' \| 'gallery' \| 'text' \| 'quick_add'` |
| `notes` | `text` | Whole-meal AI note |
| `clarifying_question` | `text` | Optional AI clarifying question |
| `total_kcal_low` | `integer` NOT NULL | Recomputed server-side from `meal_items` |
| `total_kcal_high` | `integer` NOT NULL | Recomputed server-side from `meal_items` |
| `total_protein_g` | `real` NOT NULL | Recomputed server-side from `meal_items` |
| `total_carbs_g` | `real` NOT NULL | Recomputed server-side from `meal_items` |
| `total_fat_g` | `real` NOT NULL | Recomputed server-side from `meal_items` |
| `created_at` | `timestamp` NOT NULL | Default `now()` |
| `updated_at` | `timestamp` NOT NULL | Default `now()` |

### `meal_items`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | Default random UUID |
| `meal_id` | `uuid` FK -> `meals.id` (`ON DELETE CASCADE`) | Parent meal (always ownership-checked via `meals.clerk_user_id`) |
| `name` | `text` NOT NULL | Dish name (e.g., `"Dal Tadka"`) |
| `quantity` | `real` NOT NULL | E.g., `1`, `2` |
| `unit` | `text` NOT NULL | E.g., `'katori' \| 'roti' \| 'piece' \| 'plate'` |
| `grams` | `real` NOT NULL | Estimated weight in grams |
| `base_kcal_low` | `integer` NOT NULL | Original AI/Quick-Add baseline |
| `base_kcal_high` | `integer` NOT NULL | Original AI/Quick-Add baseline |
| `base_protein_g` | `real` NOT NULL | Original baseline |
| `base_carbs_g` | `real` NOT NULL | Original baseline |
| `base_fat_g` | `real` NOT NULL | Original baseline |
| `base_oil_tsp` | `real` NOT NULL | Assumed baseline oil/ghee in tsp |
| `portion_multiplier` | `real` NOT NULL | Default `1.0` (`0.75 \| 1.0 \| 1.25` or count ratio) |
| `oil_level` | `text` NOT NULL | `'light' \| 'normal' \| 'heavy'` |
| `confidence` | `text` NOT NULL | `'high' \| 'medium' \| 'low'` |
| `kcal_low` | `integer` NOT NULL | Computed server-side via `recalculateItem` |
| `kcal_high` | `integer` NOT NULL | Computed server-side via `recalculateItem` |
| `protein_g` | `real` NOT NULL | Computed server-side via `recalculateItem` |
| `carbs_g` | `real` NOT NULL | Computed server-side via `recalculateItem` |
| `fat_g` | `real` NOT NULL | Computed server-side via `recalculateItem` |
| `sort_order` | `integer` NOT NULL | Display order |

### `daily_scan_usage`
| Column | Type | Notes |
| --- | --- | --- |
| `clerk_user_id` | `text` NOT NULL | Composite PK part 1 |
| `usage_date` | `text` NOT NULL | Composite PK part 2 (server UTC `YYYY-MM-DD`) |
| `scan_count` | `integer` NOT NULL | Atomically incremented up to `20` |
| `updated_at` | `timestamp` NOT NULL | Default `now()` |

---

## 5. API Routes (`src/app/api/*+api.ts`)

Every route (except the temporary `/api/health` smoke check) uses `src/lib/server/auth.ts` to verify the Clerk JWT and extract `clerkUserId`, validates inputs with `zod`, and filters every DB query by `clerkUserId`.

- **`GET /api/health` *(temporary — remove or require auth before release)*** — Smoke-test route returning `{ ok: true, message: "hello", hasDatabaseUrl: Boolean(process.env.DATABASE_URL) }` to verify Expo Go -> API route connectivity and confirm `DATABASE_URL` exists server-side only.
- **`GET /api/profile`** — `WHERE clerk_user_id = clerkUserId`; returns profile or `404`.
- **`POST /api/profile`** — `zod`-validated; checks `is_adult_confirmed` AND `age >= 18` from `birth_date`, calorie floor, and pace cap; upserts for `clerkUserId`.
- **`PATCH /api/profile`** — `zod`-validated; updates goal, pace, units, or custom targets `WHERE clerk_user_id = clerkUserId`.
- **`DELETE /api/account`** — Deletes `meals` (cascading `meal_items`), `daily_scan_usage`, and `profiles` `WHERE clerk_user_id = clerkUserId` in Neon first, then deletes the Clerk user via `@clerk/backend`.
- **`POST /api/analyze`** — `zod`-validated (`exactly one` of image or `<= 500` char text, `image/jpeg|png|webp`, max base64 size):
  - When `process.env.MOCK_AI === 'true'`, skips quota increment and returns realistic multi-item South Asian plate JSON.
  - Otherwise atomically increments `daily_scan_usage` for `(clerkUserId, utcDate)` (`WHERE scan_count < 20 RETURNING`, returning `429` if no row), then calls Gemini, validates output with `zod` (retrying once on bad JSON as part of the same scan, returning clean `502` on second failure).
- **`GET /api/meals?from=YYYY-MM-DD&to=YYYY-MM-DD`** — `zod`-validated query dates; `WHERE clerk_user_id = clerkUserId` for meals + nested items in range plus lookback `logged_on` dates for streak calculation.
- **`POST /api/meals`** — `zod`-validated; recomputes item values and meal totals server-side via `src/lib/nutrition.ts` and saves inside a DB transaction owned by `clerkUserId`.
- **`PATCH /api/meals/[id]`** — `zod`-validated; updates meal slot or edited items `WHERE id = id AND clerk_user_id = clerkUserId` and recomputes totals server-side.
- **`DELETE /api/meals/[id]`** — Deletes meal `WHERE id = id AND clerk_user_id = clerkUserId`.

---

## 6. Pre-Approved Dependencies

Install Expo/RN packages with `npx expo install <package>` for SDK 58 compatibility, and follow Clerk's Expo Manual setup page (`expo-web-browser` is already in `package.json`):
- **Auth & Native Storage:** `@clerk/expo`, `@clerk/backend`, `expo-secure-store`, `expo-web-browser` (installed), `expo-auth-session`, `@react-native-async-storage/async-storage`, `expo-localization`
- **Database:** `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit` (dev)
- **AI & Validation:** `@google/genai`, `zod`
- **UI & Media:** `react-native-svg`, `expo-camera`, `expo-image-picker`, `expo-image-manipulator`

---

## 7. Build Order (One Small Task per Request)

API routes and screens are split into separate tasks so each request stays small and testable:

1. **Types, config & dish list:** Create `PROGRESS.md`, `src/types/nutrition.ts`, `src/constants/nutrition-config.ts`, and `src/constants/dishes.ts` (~30 dishes marked approximate with `TODO` to audit against USDA/IFCT).
2. **Nutrition & streak engine + tests:** Implement `src/lib/nutrition.ts` (Mifflin-St Jeor, age helper, limits/floor checks, deterministic oil/portion math, streak calculation) and unit tests.
3. **Onboarding screens (local only):** Build `(onboarding)/basics.tsx`, `body.tsx`, `goal.tsx`, and `plan.tsx` backed by `AsyncStorage` (using `expo-localization` for default units).
4. **Clerk auth & entry gate:** Check Clerk's current Expo docs; wire `ClerkProvider` (`expo-secure-store`, `expo-web-browser`, `expo-auth-session`), `(auth)/welcome.tsx`, and unified auth screen (Google, Apple on iOS, Email).
5. **5a — Database, `/api/health` & `/api/profile` routes:** Configure Drizzle + Neon (`profiles`, `meals`, `meal_items`, `daily_scan_usage`), add `src/lib/server/auth.ts`, temporary `GET /api/health`, and `zod`-validated `/api/profile` routes. **Verify from Expo Go** that `/api/health` returns `"hello"` and `DATABASE_URL` is server-only.
   **5b — Wire profile sync & auth gate:** Connect post-auth check (`GET /api/profile`) and onboarding draft sync (`POST /api/profile`, clearing local storage only on 2xx).
6. **6a — Meal API routes:** Implement `zod`-validated `/api/meals` + `/api/meals/[id]` with `clerk_user_id` ownership filtering and server-side total recalculation via `src/lib/nutrition.ts`.
   **6b — Home screen:** Build `(tabs)/home.tsx` (calorie ring via `react-native-svg`, macros, streak badge, 14-day strip, meal-type grouping, delete + undo).
7. **7a — Analyze API route:** Implement `POST /api/analyze` (`zod` payload limits, `MOCK_AI` fixture first, atomic 20/day UTC cap, Gemini `zod` validation + 1 retry).
   **7b — Scan & Quick-Add screens:** Build `scan/index.tsx` and `scan/review.tsx` (Camera, Gallery, Text, Quick-Add, deterministic oil/portion edits), verify with `MOCK_AI=true`, then test real Gemini.
8. **Profile & Settings screen:** Implement `DELETE /api/account` and `(tabs)/profile.tsx` (edit goal/pace/units/targets with floor/reset, sign out, delete account, privacy/terms/feedback links, medical disclaimer).
9. **Verification, health-route cleanup & nutrition audit:** Run TypeScript (`tsc --noEmit`), lint, `<300`-line file check, remove or auth-protect `/api/health`, test end-to-end on iOS/Android, and verify top dishes in `src/constants/dishes.ts` against USDA / IFCT tables.
10. **Privacy policy & Terms pages:** Create static Privacy Policy and Terms of Service pages and wire links in `(tabs)/profile.tsx`.
11. **Landing page, README & demo video:** Build static landing page, update `README.md`, and prepare demo video walkthrough.

---

## 8. Scope Cut Order (If Falling Behind)

1. Feedback link
2. Diet style
3. Imperial units
4. Item-level editing of saved meals (keep delete)
5. Editing past days (keep viewing)
6. Text fallback
