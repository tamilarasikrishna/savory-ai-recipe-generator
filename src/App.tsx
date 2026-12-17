import { useEffect, useState } from "react";
import { HomePage } from "./components/HomePage";
import { RecipeResultsPage } from "./components/RecipeResultsPage";
import { TopBar } from "./components/TopBar";
import type { GeneratedRecipe } from "./types/recipe";

const SAVED_RECIPES_KEY = "savorly_saved_recipes_v1";

function loadSavedRecipes(): GeneratedRecipe[] {
  try {
    const raw = localStorage.getItem(SAVED_RECIPES_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GeneratedRecipe[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<"home" | "results">("home");
  const [selectedImageDataUrl, setSelectedImageDataUrl] = useState<string | null>(null);
  const [selectedMimeType, setSelectedMimeType] = useState<string>("image/jpeg");
  const [selectedImageName, setSelectedImageName] = useState<string>("");
  const [servings, setServings] = useState<number>(2);
  const [dietaryFocus, setDietaryFocus] = useState<string>("Standard");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<GeneratedRecipe | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<GeneratedRecipe[]>(() =>
    loadSavedRecipes(),
  );

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(savedRecipes));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRecipes]);

  const handleNavigateHome = (sectionId?: string) => {
    setActiveView("home");
    if (sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStartUpload = () => {
    setActiveView("home");
    requestAnimationFrame(() => {
      setTimeout(() => {
        document
          .getElementById("upload-section")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
    });
  };

  const handleImageSelected = (
    dataUrl: string,
    mimeType: string,
    label: string,
  ) => {
    setSelectedImageDataUrl(dataUrl);
    setSelectedMimeType(mimeType);
    setSelectedImageName(label);
    setErrorMessage(null);
  };

  const handleClearImage = () => {
    setSelectedImageDataUrl(null);
    setSelectedImageName("");
    setErrorMessage(null);
  };

  const handleGenerateRecipe = async () => {
    if (!selectedImageDataUrl || isGenerating) {
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch("/api/recipe/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: selectedImageDataUrl,
          mimeType: selectedMimeType,
          servings,
          dietaryFocus,
        }),
      });

      const payload = (await response.json()) as {
        recipe?: Omit<GeneratedRecipe, "id" | "imageDataUrl" | "createdAt">;
        error?: string;
      };

      if (!response.ok || !payload.recipe) {
        setErrorMessage(
          payload.error ||
            "Could not generate a recipe from that image. Please try another photo.",
        );
        return;
      }

      const generated: GeneratedRecipe = {
        ...payload.recipe,
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `recipe-${Date.now()}`,
        imageDataUrl: selectedImageDataUrl,
        createdAt: new Date().toISOString(),
      };

      setActiveRecipe(generated);
      setSavedRecipes((prev) => [generated, ...prev].slice(0, 12));
      setActiveView("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage(
          "The request took too long to respond. Please try again with a smaller or clearer food photo.",
        );
      } else {
        setErrorMessage(
          "Unable to reach the recipe service right now. Please check your connection and try again.",
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  const handleOpenSavedRecipe = (recipe: GeneratedRecipe) => {
    setActiveRecipe(recipe);
    setActiveView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteSavedRecipe = (id: string) => {
    setSavedRecipes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleSave = (recipe: GeneratedRecipe) => {
    setSavedRecipes((prev) => {
      const exists = prev.some((item) => item.id === recipe.id);
      if (exists) {
        return prev.filter((item) => item.id !== recipe.id);
      }
      return [recipe, ...prev].slice(0, 12);
    });
  };

  const isRecipeSaved = activeRecipe
    ? savedRecipes.some((item) => item.id === activeRecipe.id)
    : false;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <TopBar
        activeView={activeView}
        savedCount={savedRecipes.length}
        onNavigateHome={handleNavigateHome}
        onStartUpload={handleStartUpload}
      />

      <div className="flex-1">
        {activeView === "results" && activeRecipe ? (
          <RecipeResultsPage
            recipe={activeRecipe}
            isSaved={isRecipeSaved}
            onBackHome={() => handleNavigateHome("upload-section")}
            onToggleSave={handleToggleSave}
            onStartAnother={() => {
              handleClearImage();
              handleStartUpload();
            }}
          />
        ) : (
          <HomePage
            selectedImageDataUrl={selectedImageDataUrl}
            selectedImageName={selectedImageName}
            servings={servings}
            dietaryFocus={dietaryFocus}
            isGenerating={isGenerating}
            errorMessage={errorMessage}
            savedRecipes={savedRecipes}
            onImageSelected={handleImageSelected}
            onClearImage={handleClearImage}
            onServingsChange={setServings}
            onDietaryFocusChange={setDietaryFocus}
            onGenerateRecipe={handleGenerateRecipe}
            onOpenSavedRecipe={handleOpenSavedRecipe}
            onDeleteSavedRecipe={handleDeleteSavedRecipe}
          />
        )}
      </div>

      <footer className="border-t border-zinc-200 bg-white py-8 no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-zinc-500 sm:px-6">
          <span className="font-display font-semibold text-zinc-900">Savorly</span>
          <span>Beginner-friendly recipes from any food photo.</span>
        </div>
      </footer>
    </div>
  );
}
