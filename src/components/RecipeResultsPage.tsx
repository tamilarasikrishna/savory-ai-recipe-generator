import {
  ArrowLeft,
  Bookmark,
  Check,
  Minus,
  Plus,
  Printer,
  RotateCcw,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { GeneratedRecipe } from "../types/recipe";
import { formatScaledAmount } from "../utils/image";
import { ResilientImage } from "./ResilientImage";

interface RecipeResultsPageProps {
  recipe: GeneratedRecipe;
  isSaved: boolean;
  onBackHome: () => void;
  onToggleSave: (recipe: GeneratedRecipe) => void;
  onStartAnother: () => void;
}

export function RecipeResultsPage({
  recipe,
  isSaved,
  onBackHome,
  onToggleSave,
  onStartAnother,
}: RecipeResultsPageProps) {
  const [targetServings, setTargetServings] = useState(recipe.servings || 2);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setTargetServings(recipe.servings || 2);
    setCheckedIngredients({});
    setCompletedSteps({});
  }, [recipe.id, recipe.servings]);

  const toggleIngredient = (index: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const spottedList = recipe.ingredients
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => item.category === "spotted");

  const pantryList = recipe.ingredients
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => item.category !== "spotted");

  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;
  const completedStepCount = Object.values(completedSteps).filter(Boolean).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 no-print">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Upload
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(recipe)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? "fill-emerald-700" : ""}`} />
            {isSaved ? "Saved" : "Save Recipe"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>

          <button
            type="button"
            onClick={onStartAnother}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            Cook Another Dish
          </button>
        </div>
      </div>

      {/* Dish Header & Photo */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] bg-zinc-100">
              <ResilientImage
                src={recipe.imageDataUrl}
                alt={recipe.foodName}
                fallbackTitle={recipe.foodName}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500">
                <span>{recipe.cuisine}</span>
                <span aria-hidden="true">·</span>
                <span>{recipe.difficulty}</span>
                {recipe.dietaryTags.slice(0, 3).map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-2">
                    <span aria-hidden="true">·</span>
                    <span>{tag}</span>
                  </span>
                ))}
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-900 text-balance sm:text-4xl">
                {recipe.foodName}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-zinc-600">
                {recipe.subtitle}
              </p>

              {recipe.spottedIngredients.length > 0 && (
                <div className="mt-5 border-t border-zinc-100 pt-4">
                  <p className="text-xs font-semibold text-zinc-500">
                    Identified in your photo
                  </p>
                  <p className="mt-1 text-sm text-zinc-800">
                    {recipe.spottedIngredients.join(" · ")}
                  </p>
                </div>
              )}
            </div>

            {/* Prep Time, Cook Time, Total Time, and Interactive Servings */}
            <div className="mt-6 grid grid-cols-2 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50/70 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
              <div className="p-4">
                <p className="text-xs font-medium text-zinc-500">Prep Time</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums">
                  {recipe.prepTimeMinutes} mins
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-zinc-500">Cook Time</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums">
                  {recipe.cookTimeMinutes} mins
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-zinc-500">Total Time</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums">
                  {recipe.totalTimeMinutes} mins
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-zinc-500">Servings</p>
                <div className="mt-1 flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Decrease servings"
                    onClick={() => setTargetServings((s) => Math.max(1, s - 1))}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 no-print"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[1.5rem] text-center text-lg font-semibold text-zinc-900 tabular-nums">
                    {targetServings}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase servings"
                    onClick={() => setTargetServings((s) => Math.min(12, s + 1))}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 no-print"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Recipe Content Grid */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Ingredients & Alternative Ingredients */}
        <div className="space-y-8 lg:col-span-5">
          {/* Ingredients List */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
              <h2 className="font-display text-xl font-bold text-zinc-900">
                Ingredients
              </h2>
              <span className="text-xs font-medium text-zinc-500 tabular-nums">
                {checkedCount} of {recipe.ingredients.length} ready
              </span>
            </div>

            {spottedList.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold text-emerald-700">
                  Main ingredients
                </p>
                <ul className="mt-3 divide-y divide-zinc-100">
                  {spottedList.map(({ item, idx }) => {
                    const isChecked = Boolean(checkedIngredients[idx]);
                    const quantity = formatScaledAmount(
                      item.amount,
                      recipe.servings || 2,
                      targetServings,
                      item.unit,
                      item.displayQuantity,
                    );
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-zinc-50/70"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                              isChecked
                                ? "border-emerald-700 bg-emerald-700 text-white"
                                : "border-zinc-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className="flex-1 text-sm leading-relaxed">
                            <span
                              className={`font-semibold tabular-nums ${
                                isChecked
                                  ? "text-zinc-400 line-through"
                                  : "text-zinc-900"
                              }`}
                            >
                              {quantity}
                            </span>{" "}
                            <span
                              className={
                                isChecked
                                  ? "text-zinc-400 line-through"
                                  : "text-zinc-800"
                              }
                            >
                              {item.name}
                            </span>
                            {item.note && (
                              <span className="ml-1 text-zinc-500">
                                ({item.note})
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {pantryList.length > 0 && (
              <div className="mt-6 border-t border-zinc-200 pt-5">
                <p className="text-xs font-semibold text-zinc-500">
                  Pantry basics you may need
                </p>
                <ul className="mt-3 divide-y divide-zinc-100">
                  {pantryList.map(({ item, idx }) => {
                    const isChecked = Boolean(checkedIngredients[idx]);
                    const quantity = formatScaledAmount(
                      item.amount,
                      recipe.servings || 2,
                      targetServings,
                      item.unit,
                      item.displayQuantity,
                    );
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-zinc-50/70"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                              isChecked
                                ? "border-emerald-700 bg-emerald-700 text-white"
                                : "border-zinc-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className="flex-1 text-sm leading-relaxed">
                            <span
                              className={`font-semibold tabular-nums ${
                                isChecked
                                  ? "text-zinc-400 line-through"
                                  : "text-zinc-900"
                              }`}
                            >
                              {quantity}
                            </span>{" "}
                            <span
                              className={
                                isChecked
                                  ? "text-zinc-400 line-through"
                                  : "text-zinc-800"
                              }
                            >
                              {item.name}
                            </span>
                            {item.note && (
                              <span className="ml-1 text-zinc-500">
                                ({item.note})
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Alternative Ingredients */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-zinc-900">
              Alternative Ingredients
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Missing something in your kitchen? Use any of these easy swaps.
            </p>

            <ul className="mt-5 divide-y divide-zinc-100">
              {recipe.alternatives.map((alt, idx) => (
                <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-500">
                      Instead of <span className="text-zinc-800">{alt.original}</span>
                    </span>
                    <span className="text-sm font-semibold text-emerald-800">
                      Use {alt.substitute}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {alt.reason}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Step-by-Step Instructions & Nutrition */}
        <div className="space-y-8 lg:col-span-7">
          {/* Instructions */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
              <h2 className="font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                Step-by-Step Instructions
              </h2>
              <span className="text-xs font-medium text-zinc-500 tabular-nums">
                {completedStepCount} of {recipe.instructions.length} done
              </span>
            </div>

            <ol className="mt-6 divide-y divide-zinc-100">
              {recipe.instructions.map((step, idx) => {
                const isDone = Boolean(completedSteps[idx]);
                const stepNumber = String(idx + 1).padStart(2, "0");
                return (
                  <li key={idx} className="py-5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className="group flex w-full items-start gap-4 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors ${
                          isDone
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-zinc-200 bg-zinc-50 text-zinc-700 group-hover:border-zinc-300"
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : stepNumber}
                      </span>
                      <p
                        className={`flex-1 text-base leading-relaxed transition-colors ${
                          isDone ? "text-zinc-400 line-through" : "text-zinc-800"
                        }`}
                      >
                        {step}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>

            {recipe.beginnerTip && (
              <div className="mt-7 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-5">
                <p className="text-xs font-semibold text-emerald-900">
                  Beginner Kitchen Tip
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-emerald-950">
                  {recipe.beginnerTip}
                </p>
              </div>
            )}
          </section>

          {/* Nutritional Information */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-4">
              <h2 className="font-display text-xl font-bold text-zinc-900">
                Nutritional Information
              </h2>
              <span className="text-xs font-medium text-zinc-500">
                Estimated per serving
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Calories</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.calories}{" "}
                  <span className="text-sm font-medium text-zinc-500">kcal</span>
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Protein</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.proteinGrams}
                  <span className="text-sm font-medium text-zinc-500">g</span>
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Carbohydrates</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.carbsGrams}
                  <span className="text-sm font-medium text-zinc-500">g</span>
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Fat</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.fatGrams}
                  <span className="text-sm font-medium text-zinc-500">g</span>
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Fiber</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.fiberGrams}
                  <span className="text-sm font-medium text-zinc-500">g</span>
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <p className="text-xs font-medium text-zinc-500">Sodium</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">
                  {recipe.nutrition.sodiumMg}{" "}
                  <span className="text-sm font-medium text-zinc-500">mg</span>
                </p>
              </div>
            </div>

            {recipe.nutrition.summary && (
              <p className="mt-5 text-sm leading-relaxed text-zinc-600">
                {recipe.nutrition.summary}
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
