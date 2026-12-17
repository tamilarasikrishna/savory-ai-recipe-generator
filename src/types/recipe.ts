export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
  displayQuantity: string;
  category: "spotted" | "pantry";
  note?: string;
}

export interface RecipeAlternative {
  original: string;
  substitute: string;
  reason: string;
}

export interface RecipeNutrition {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sodiumMg: number;
  summary: string;
}

export interface GeneratedRecipe {
  id: string;
  foodName: string;
  subtitle: string;
  cuisine: string;
  difficulty: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  servings: number;
  spottedIngredients: string[];
  ingredients: RecipeIngredient[];
  instructions: string[];
  alternatives: RecipeAlternative[];
  nutrition: RecipeNutrition;
  beginnerTip: string;
  dietaryTags: string[];
  imageDataUrl: string;
  createdAt: string;
}

export interface SampleDish {
  id: string;
  title: string;
  cuisine: string;
  prepLabel: string;
  description: string;
  imageUrl: string;
}
