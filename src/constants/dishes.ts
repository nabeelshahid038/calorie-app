import type { QuickAddDish } from '@/types/nutrition';

/**
 * Common home-cooked South Asian dishes for offline/zero-AI Quick Add logging.
 *
 * NOTE: All nutrition values below are approximate home-cooked estimates.
 * TODO: verify values against USDA / IFCT (India Food Composition Tables)
 *       before public launch (prioritize the 10 most common staples first).
 */
export const QUICK_ADD_DISHES: readonly QuickAddDish[] = [
  // Breads
  {
    id: 'phulka-roti', name: 'Phulka / Roti (Whole Wheat, No Ghee)', category: 'breads',
    defaultQuantity: 1, unit: 'roti', grams: 35, kcalLow: 80, kcalHigh: 100,
    proteinG: 3.0, carbsG: 17.0, fatG: 0.5, oilTsp: 0, isCountable: true,
  },
  {
    id: 'ghee-roti', name: 'Roti with Ghee', category: 'breads',
    defaultQuantity: 1, unit: 'roti', grams: 40, kcalLow: 115, kcalHigh: 140,
    proteinG: 3.0, carbsG: 17.0, fatG: 4.5, oilTsp: 1.0, isCountable: true,
  },
  {
    id: 'plain-paratha', name: 'Plain Whole Wheat Paratha', category: 'breads',
    defaultQuantity: 1, unit: 'piece', grams: 75, kcalLow: 210, kcalHigh: 260,
    proteinG: 5.5, carbsG: 30.0, fatG: 9.0, oilTsp: 2.0, isCountable: true,
  },
  {
    id: 'aloo-paratha', name: 'Aloo Paratha', category: 'breads',
    defaultQuantity: 1, unit: 'piece', grams: 120, kcalLow: 270, kcalHigh: 340,
    proteinG: 6.5, carbsG: 42.0, fatG: 11.0, oilTsp: 2.0, isCountable: true,
  },
  {
    id: 'plain-naan', name: 'Tandoori Naan (Plain)', category: 'breads',
    defaultQuantity: 1, unit: 'piece', grams: 90, kcalLow: 240, kcalHigh: 290,
    proteinG: 7.5, carbsG: 45.0, fatG: 4.5, oilTsp: 0.5, isCountable: true,
  },

  // Dal & Legumes
  {
    id: 'dal-tadka', name: 'Dal Tadka (Toor / Moong)', category: 'dal_legumes',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 155, kcalHigh: 205,
    proteinG: 8.5, carbsG: 21.0, fatG: 6.0, oilTsp: 1.25, isCountable: false,
  },
  {
    id: 'dal-makhani', name: 'Dal Makhani (Home-Style)', category: 'dal_legumes',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 230, kcalHigh: 300,
    proteinG: 9.0, carbsG: 23.0, fatG: 13.0, oilTsp: 2.5, isCountable: false,
  },
  {
    id: 'rajma-masala', name: 'Rajma Masala', category: 'dal_legumes',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 180, kcalHigh: 235,
    proteinG: 9.0, carbsG: 26.0, fatG: 6.0, oilTsp: 1.25, isCountable: false,
  },
  {
    id: 'chole-masala', name: 'Chana / Chole Masala', category: 'dal_legumes',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 195, kcalHigh: 255,
    proteinG: 9.0, carbsG: 28.0, fatG: 7.0, oilTsp: 1.5, isCountable: false,
  },
  {
    id: 'sambar', name: 'Vegetable Sambar', category: 'dal_legumes',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 110, kcalHigh: 150,
    proteinG: 5.5, carbsG: 16.0, fatG: 3.5, oilTsp: 0.75, isCountable: false,
  },

  // Sabzi & Vegetarian Mains
  {
    id: 'bhindi-sabzi', name: 'Bhindi Masala / Okra Sabzi', category: 'sabzi_veg',
    defaultQuantity: 1, unit: 'katori', grams: 140, kcalLow: 130, kcalHigh: 185,
    proteinG: 3.0, carbsG: 13.0, fatG: 9.5, oilTsp: 2.0, isCountable: false,
  },
  {
    id: 'aloo-gobi', name: 'Aloo Gobi Sabzi', category: 'sabzi_veg',
    defaultQuantity: 1, unit: 'katori', grams: 150, kcalLow: 145, kcalHigh: 200,
    proteinG: 3.5, carbsG: 18.0, fatG: 8.0, oilTsp: 1.75, isCountable: false,
  },
  {
    id: 'palak-paneer', name: 'Palak Paneer', category: 'sabzi_veg',
    defaultQuantity: 1, unit: 'katori', grams: 180, kcalLow: 235, kcalHigh: 305,
    proteinG: 12.0, carbsG: 9.0, fatG: 19.0, oilTsp: 2.0, isCountable: false,
  },
  {
    id: 'paneer-bhurji', name: 'Paneer Bhurji', category: 'sabzi_veg',
    defaultQuantity: 1, unit: 'katori', grams: 150, kcalLow: 245, kcalHigh: 315,
    proteinG: 14.0, carbsG: 7.0, fatG: 20.0, oilTsp: 2.0, isCountable: false,
  },
  {
    id: 'mixed-veg-sabzi', name: 'Mixed Veg Dry Sabzi', category: 'sabzi_veg',
    defaultQuantity: 1, unit: 'katori', grams: 150, kcalLow: 125, kcalHigh: 175,
    proteinG: 3.5, carbsG: 14.0, fatG: 7.5, oilTsp: 1.5, isCountable: false,
  },

  // Protein Curries & Eggs
  {
    id: 'home-chicken-curry', name: 'Home-Style Chicken Curry', category: 'protein_curry',
    defaultQuantity: 1, unit: 'katori', grams: 200, kcalLow: 245, kcalHigh: 315,
    proteinG: 23.0, carbsG: 7.0, fatG: 15.0, oilTsp: 2.0, isCountable: false,
  },
  {
    id: 'mutton-curry', name: 'Home-Style Mutton / Goat Curry', category: 'protein_curry',
    defaultQuantity: 1, unit: 'katori', grams: 200, kcalLow: 310, kcalHigh: 400,
    proteinG: 22.0, carbsG: 7.0, fatG: 24.0, oilTsp: 2.5, isCountable: false,
  },
  {
    id: 'egg-bhurji', name: 'Masala Egg Bhurji (2 Eggs)', category: 'protein_curry',
    defaultQuantity: 1, unit: 'serving', grams: 130, kcalLow: 195, kcalHigh: 250,
    proteinG: 13.0, carbsG: 4.5, fatG: 15.5, oilTsp: 1.5, isCountable: false,
  },
  {
    id: 'fish-curry', name: 'Home-Style Fish Curry', category: 'protein_curry',
    defaultQuantity: 1, unit: 'katori', grams: 190, kcalLow: 210, kcalHigh: 275,
    proteinG: 21.0, carbsG: 6.0, fatG: 12.5, oilTsp: 1.75, isCountable: false,
  },
  {
    id: 'tandoori-chicken', name: 'Tandoori Chicken (Leg/Thigh)', category: 'protein_curry',
    defaultQuantity: 1, unit: 'piece', grams: 150, kcalLow: 215, kcalHigh: 270,
    proteinG: 26.0, carbsG: 3.0, fatG: 12.0, oilTsp: 1.0, isCountable: true,
  },

  // Rice & Biryani
  {
    id: 'steamed-rice', name: 'Steamed White / Basmati Rice', category: 'rice_biryani',
    defaultQuantity: 1, unit: 'katori', grams: 150, kcalLow: 175, kcalHigh: 210,
    proteinG: 4.0, carbsG: 41.0, fatG: 0.5, oilTsp: 0, isCountable: false,
  },
  {
    id: 'jeera-rice', name: 'Jeera Rice', category: 'rice_biryani',
    defaultQuantity: 1, unit: 'katori', grams: 160, kcalLow: 215, kcalHigh: 265,
    proteinG: 4.0, carbsG: 40.0, fatG: 5.5, oilTsp: 1.25, isCountable: false,
  },
  {
    id: 'khichdi', name: 'Moong Dal Khichdi', category: 'rice_biryani',
    defaultQuantity: 1, unit: 'katori', grams: 200, kcalLow: 210, kcalHigh: 270,
    proteinG: 7.5, carbsG: 33.0, fatG: 6.5, oilTsp: 1.5, isCountable: false,
  },
  {
    id: 'chicken-biryani', name: 'Chicken Biryani (Home-Cooked)', category: 'rice_biryani',
    defaultQuantity: 1, unit: 'plate', grams: 300, kcalLow: 440, kcalHigh: 560,
    proteinG: 24.0, carbsG: 52.0, fatG: 18.0, oilTsp: 2.5, isCountable: false,
  },

  // Sides, Breakfast & Snacks
  {
    id: 'cucumber-raita', name: 'Cucumber / Boondi Raita', category: 'sides_snacks',
    defaultQuantity: 1, unit: 'katori', grams: 120, kcalLow: 70, kcalHigh: 100,
    proteinG: 4.0, carbsG: 6.5, fatG: 3.5, oilTsp: 0, isCountable: false,
  },
  {
    id: 'plain-dahi', name: 'Plain Dahi / Yogurt', category: 'sides_snacks',
    defaultQuantity: 1, unit: 'katori', grams: 120, kcalLow: 65, kcalHigh: 85,
    proteinG: 4.2, carbsG: 5.5, fatG: 3.5, oilTsp: 0, isCountable: false,
  },
  {
    id: 'poha', name: 'Kanda Poha (With Peanuts)', category: 'sides_snacks',
    defaultQuantity: 1, unit: 'katori', grams: 160, kcalLow: 210, kcalHigh: 265,
    proteinG: 4.5, carbsG: 34.0, fatG: 7.5, oilTsp: 1.25, isCountable: false,
  },
  {
    id: 'idli-plain', name: 'Steamed Idli', category: 'sides_snacks',
    defaultQuantity: 2, unit: 'piece', grams: 100, kcalLow: 115, kcalHigh: 145,
    proteinG: 4.0, carbsG: 25.0, fatG: 0.6, oilTsp: 0, isCountable: true,
  },
  {
    id: 'plain-dosa', name: 'Plain Dosa (Home-Style)', category: 'sides_snacks',
    defaultQuantity: 1, unit: 'piece', grams: 90, kcalLow: 155, kcalHigh: 200,
    proteinG: 4.0, carbsG: 26.0, fatG: 5.0, oilTsp: 1.0, isCountable: true,
  },

  // Beverages
  {
    id: 'masala-chai', name: 'Masala Chai (Milk + 1 tsp Sugar)', category: 'beverages',
    defaultQuantity: 1, unit: 'cup', grams: 150, kcalLow: 65, kcalHigh: 90,
    proteinG: 2.2, carbsG: 9.5, fatG: 2.5, oilTsp: 0, isCountable: true,
  },
];
