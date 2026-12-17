import {
  AlertCircle,
  Camera,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { HERO_IMAGE_URL, SAMPLE_DISHES } from "../data/samples";
import type { GeneratedRecipe, SampleDish } from "../types/recipe";
import { fileToResizedDataUrl, imageUrlToResizedDataUrl } from "../utils/image";
import { CameraModal } from "./CameraModal";
import { ResilientImage } from "./ResilientImage";

interface HomePageProps {
  selectedImageDataUrl: string | null;
  selectedImageName: string;
  servings: number;
  dietaryFocus: string;
  isGenerating: boolean;
  errorMessage: string | null;
  savedRecipes: GeneratedRecipe[];
  onImageSelected: (dataUrl: string, mimeType: string, label: string) => void;
  onClearImage: () => void;
  onServingsChange: (servings: number) => void;
  onDietaryFocusChange: (focus: string) => void;
  onGenerateRecipe: () => void;
  onOpenSavedRecipe: (recipe: GeneratedRecipe) => void;
  onDeleteSavedRecipe: (id: string) => void;
}

const SERVING_OPTIONS = [1, 2, 4, 6];
const DIETARY_OPTIONS = [
  "Standard",
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "High Protein",
];

export function HomePage({
  selectedImageDataUrl,
  selectedImageName,
  servings,
  dietaryFocus,
  isGenerating,
  errorMessage,
  savedRecipes,
  onImageSelected,
  onClearImage,
  onServingsChange,
  onDietaryFocusChange,
  onGenerateRecipe,
  onOpenSavedRecipe,
  onDeleteSavedRecipe,
}: HomePageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [preparingSampleId, setPreparingSampleId] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setLocalError("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }
    setLocalError(null);
    try {
      const { dataUrl, mimeType } = await fileToResizedDataUrl(file);
      onImageSelected(dataUrl, mimeType, file.name);
    } catch {
      setLocalError("We couldn't read that image file. Please try another photo.");
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await handleFile(file);
    }
    event.target.value = "";
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      await handleFile(file);
    }
  };

  const handleSelectSample = async (sample: SampleDish) => {
    setLocalError(null);
    setPreparingSampleId(sample.id);
    try {
      const { dataUrl, mimeType } = await imageUrlToResizedDataUrl(sample.imageUrl);
      onImageSelected(dataUrl, mimeType, sample.title);
      document
        .getElementById("upload-section")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      setLocalError("Could not load that sample photo. Please try uploading your own.");
    } finally {
      setPreparingSampleId(null);
    }
  };

  const scrollToUpload = () => {
    document
      .getElementById("upload-section")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const combinedError = localError || errorMessage;

  return (
    <main>
      {/* Hero Split Section */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-emerald-700">
                Home Kitchen Companion
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-zinc-900 text-balance"
                style={{ fontSize: "clamp(2.25rem, 4vw, 3.4rem)", lineHeight: 1.1 }}
              >
                Snap any dish. Cook it tonight with confidence.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                Upload a meal photo or take a quick picture with your camera. Savorly
                identifies the dish and builds a clear, beginner-friendly recipe with
                exact quantities, easy ingredient swaps, and nutrition facts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={scrollToUpload}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
                >
                  <Upload className="h-4 w-4" />
                  Upload a Food Photo
                </button>
                <a
                  href="#samples-section"
                  className="text-sm font-semibold text-zinc-700 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-950 hover:decoration-zinc-900 whitespace-nowrap shrink-0"
                >
                  Try a sample dish
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  alt="Freshly plated pasta dish on a sunlit limestone kitchen counter with tomatoes and basil"
                  fallbackTitle="Fresh Home Cooking"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Feature Strip */}
        <div className="border-t border-zinc-200 bg-zinc-50/70">
          <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-zinc-200 px-4 sm:grid-cols-2 sm:divide-y-0 sm:divide-x sm:px-6 lg:grid-cols-4">
            <div className="py-6 sm:pr-6">
              <p className="text-sm font-semibold text-zinc-900">
                01. Photo Recognition
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Automatically identifies the dish and visible ingredients in seconds.
              </p>
            </div>
            <div className="py-6 sm:px-6">
              <p className="text-sm font-semibold text-zinc-900">
                02. Beginner Steps
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Plain-English instructions with clear prep times, cook times, and tips.
              </p>
            </div>
            <div className="py-6 sm:px-6">
              <p className="text-sm font-semibold text-zinc-900">
                03. Smart Swaps
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Practical pantry substitutes if you are missing an ingredient.
              </p>
            </div>
            <div className="py-6 sm:pl-6">
              <p className="text-sm font-semibold text-zinc-900">
                04. Nutrition Per Serving
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Clear calorie, protein, carb, and fat estimates for every plate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Image Upload & Capture Section */}
      <section
        id="upload-section"
        className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-16"
      >
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Start with a food photo
          </h2>
          <p className="mt-2 text-base text-zinc-600">
            Drop an image below, choose from your files, or snap a picture right now.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={mobileCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          {!selectedImageDataUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                isDragging
                  ? "border-emerald-600 bg-emerald-50/50"
                  : "border-zinc-300 bg-zinc-50/60 hover:border-zinc-400"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-emerald-700">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-semibold text-zinc-900">
                Drag and drop a food photo here
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Works best with clear, well-lit photos of a dish or meal (JPG, PNG, WebP)
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  <Upload className="h-4 w-4" />
                  Choose Photo
                </button>
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
                >
                  <Camera className="h-4 w-4" />
                  Take Photo
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
              <div className="md:col-span-6">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                  <img
                    src={selectedImageDataUrl}
                    alt={selectedImageName || "Selected food photo"}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-zinc-500 max-w-[200px]">
                    {selectedImageName || "Selected food photo"}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-zinc-700 underline underline-offset-4 hover:text-zinc-950 disabled:opacity-50"
                    >
                      Change Photo
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        setLocalError(null);
                        onClearImage();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-6 md:col-span-6">
                <div>
                  <h3 className="text-base font-semibold text-zinc-900">
                    Customize your recipe
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600">
                    Choose how many portions you want to cook and any diet preference.
                  </p>

                  <div className="mt-5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Servings
                    </label>
                    <div className="mt-2 grid grid-cols-4 gap-2 rounded-lg bg-zinc-100 p-1">
                      {SERVING_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => onServingsChange(option)}
                          className={`rounded-md py-2 text-sm font-medium tabular-nums transition-colors ${
                            servings === option
                              ? "bg-white text-zinc-900 shadow-xs"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="dietary-select"
                      className="block text-xs font-semibold text-zinc-700"
                    >
                      Dietary Style
                    </label>
                    <select
                      id="dietary-select"
                      value={dietaryFocus}
                      disabled={isGenerating}
                      onChange={(e) => onDietaryFocusChange(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-900 focus:border-emerald-700 focus:outline-none"
                    >
                      {DIETARY_OPTIONS.map((diet) => (
                        <option key={diet} value={diet}>
                          {diet}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={onGenerateRecipe}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Identifying dish &amp; writing recipe...
                      </>
                    ) : (
                      "Generate Recipe"
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {combinedError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{combinedError}</span>
            </div>
          )}
        </div>
      </section>

      {/* Sample Dishes Section */}
      <section
        id="samples-section"
        className="border-t border-zinc-200 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
              No photo handy? Try a sample dish
            </h2>
            <p className="mt-2 text-base text-zinc-600">
              Pick any dish below to load its photo and test the recipe generator right away.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_DISHES.map((sample) => (
              <article
                key={sample.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                  <ResilientImage
                    src={sample.imageUrl}
                    alt={sample.title}
                    fallbackTitle={sample.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                      <span>{sample.cuisine}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{sample.prepLabel}</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                      {sample.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                      {sample.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={preparingSampleId === sample.id || isGenerating}
                    onClick={() => handleSelectSample(sample)}
                    className="mt-5 w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50 disabled:opacity-60"
                  >
                    {preparingSampleId === sample.id
                      ? "Loading photo..."
                      : "Use This Photo"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Saved Recipes Section */}
      <section
        id="saved-section"
        className="border-t border-zinc-200 bg-zinc-50 py-14 lg:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                Saved Recipes
              </h2>
              <p className="mt-1.5 text-base text-zinc-600">
                Revisit any recipe you generated on this device.
              </p>
            </div>
          </div>

          {savedRecipes.length === 0 ? (
            <div className="mt-8 rounded-xl border border-zinc-200 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-zinc-700">
                No saved recipes yet.
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Upload a food photo or try one of the sample dishes above to generate your
                first recipe.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedRecipes.map((recipe) => (
                <article
                  key={recipe.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onOpenSavedRecipe(recipe)}
                    className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 text-left"
                  >
                    <ResilientImage
                      src={recipe.imageDataUrl}
                      alt={recipe.foodName}
                      fallbackTitle={recipe.foodName}
                      className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                    />
                  </button>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                        <span>{recipe.cuisine}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {recipe.totalTimeMinutes} mins
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {recipe.nutrition.calories} kcal
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                        {recipe.foodName}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                      <button
                        type="button"
                        onClick={() => onOpenSavedRecipe(recipe)}
                        className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        View Recipe
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${recipe.foodName}`}
                        onClick={() => onDeleteSavedRecipe(recipe.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl, mimeType) => {
          setLocalError(null);
          onImageSelected(dataUrl, mimeType, "Camera food photo");
        }}
      />
    </main>
  );
}
