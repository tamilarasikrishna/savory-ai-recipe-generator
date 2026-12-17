import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

function getGeminiApiKey(): string {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const parsed = dotenv.parse(fs.readFileSync(envPath, "utf8"));
      const fileKey = parsed.GEMINI_API_KEY?.trim();
      if (fileKey) {
        return fileKey;
      }
    }
  } catch {
    // Fall back to process.env.GEMINI_API_KEY
  }
  return process.env.GEMINI_API_KEY?.trim() || "";
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "15mb" }));

const recipeSchema = {
  type: "object",
  properties: {
    isFood: {
      type: "boolean",
      description:
        "True if the image clearly contains food, a cooked dish, ingredients, or a beverage. False if not food.",
    },
    notFoodReason: {
      type: "string",
      description:
        "Friendly explanation if isFood is false; empty string otherwise.",
    },
    foodName: {
      type: "string",
      description:
        "Clear, appetizing, beginner-friendly name of the identified dish.",
    },
    subtitle: {
      type: "string",
      description:
        "One warm, plain-English sentence describing the dish and its flavor profile.",
    },
    cuisine: {
      type: "string",
      description: "Cuisine style (e.g., Italian, American Breakfast, Asian Fusion).",
    },
    difficulty: {
      type: "string",
      description: "Cooking level, e.g., Beginner Friendly, Easy, or Intermediate.",
    },
    prepTimeMinutes: {
      type: "integer",
      description: "Preparation time in minutes.",
    },
    cookTimeMinutes: {
      type: "integer",
      description: "Active cooking time in minutes.",
    },
    totalTimeMinutes: {
      type: "integer",
      description: "Total time from start to plate in minutes.",
    },
    servings: {
      type: "integer",
      description: "Number of servings the recipe yields.",
    },
    spottedIngredients: {
      type: "array",
      items: { type: "string" },
      description:
        "List of visible ingredients identified directly from the photo.",
    },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Ingredient name." },
          amount: {
            type: "number",
            description:
              "Numeric quantity for scalable units (e.g., 2, 0.5, 1.5), or 0 if measured 'to taste' or 'a pinch'.",
          },
          unit: {
            type: "string",
            description:
              "Unit of measure (e.g., cups, tbsp, tsp, g, cloves, slices, whole), or empty string if unitless.",
          },
          displayQuantity: {
            type: "string",
            description:
              "Human-readable quantity string such as '2 cups', '1 tbsp', or 'Pinch to taste'.",
          },
          category: {
            type: "string",
            enum: ["spotted", "pantry"],
            description:
              "'spotted' if visible in the photo, 'pantry' for extra cooking basics like oil, salt, water, or spices.",
          },
          note: {
            type: "string",
            description:
              "Optional short prep note for beginners, e.g., 'finely chopped' or 'drained'.",
          },
        },
        required: ["name", "amount", "unit", "displayQuantity", "category"],
      },
      description: "Complete list of ingredients with exact quantities.",
    },
    instructions: {
      type: "array",
      items: { type: "string" },
      description:
        "Clear, beginner-friendly step-by-step cooking instructions without numbering prefixes.",
    },
    alternatives: {
      type: "array",
      items: {
        type: "object",
        properties: {
          original: { type: "string", description: "Original ingredient from recipe." },
          substitute: { type: "string", description: "Accessible alternative ingredient." },
          reason: {
            type: "string",
            description: "Brief beginner explanation of how it works or changes flavor.",
          },
        },
        required: ["original", "substitute", "reason"],
      },
      description: "3 to 5 practical ingredient substitutions.",
    },
    nutrition: {
      type: "object",
      properties: {
        calories: { type: "integer", description: "Estimated kcal per serving." },
        proteinGrams: { type: "number", description: "Protein in grams per serving." },
        carbsGrams: { type: "number", description: "Carbohydrates in grams per serving." },
        fatGrams: { type: "number", description: "Fat in grams per serving." },
        fiberGrams: { type: "number", description: "Dietary fiber in grams per serving." },
        sodiumMg: { type: "integer", description: "Estimated sodium in mg per serving." },
        summary: {
          type: "string",
          description: "Short plain-English nutrition note per serving.",
        },
      },
      required: [
        "calories",
        "proteinGrams",
        "carbsGrams",
        "fatGrams",
        "fiberGrams",
        "sodiumMg",
        "summary",
      ],
    },
    beginnerTip: {
      type: "string",
      description:
        "One encouraging, practical cooking tip or shortcut helpful for a beginner cook.",
    },
    dietaryTags: {
      type: "array",
      items: { type: "string" },
      description:
        "Up to 3 short dietary attributes like 'Vegetarian', 'High Protein', or 'Quick Meal'.",
    },
  },
  required: [
    "isFood",
    "notFoodReason",
    "foodName",
    "subtitle",
    "cuisine",
    "difficulty",
    "prepTimeMinutes",
    "cookTimeMinutes",
    "totalTimeMinutes",
    "servings",
    "spottedIngredients",
    "ingredients",
    "instructions",
    "alternatives",
    "nutrition",
    "beginnerTip",
    "dietaryTags",
  ],
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createRecipeWithRetry(
  ai: GoogleGenAI,
  mimeType: string,
  base64Data: string,
  targetServings: number,
  dietaryFocus: string,
) {
  const focusClause =
    dietaryFocus && dietaryFocus !== "Standard"
      ? `Adapt the recipe and substitutions to fit a "${dietaryFocus}" preference where appropriate.`
      : "";

  const promptText = `Analyze this food photo carefully.
1. First verify whether the photo shows food or a meal (set isFood accordingly).
2. Identify the exact dish and visible ingredients.
3. Generate a complete, reliable, beginner-friendly recipe scaled for ${targetServings} serving(s).
4. Separate visible ingredients ("spotted") from pantry staples ("pantry") inside the ingredients array.
5. Write clear, encouraging step-by-step instructions (no "1." prefixes in the strings) with helpful heat cues and visual doneness cues for beginners.
6. Suggest 3 to 5 realistic alternative ingredients people likely have at home.
7. Provide accurate per-serving nutritional estimates.
${focusClause}`;

  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        system_instruction:
          "You are a warm, knowledgeable culinary instructor who helps beginners cook delicious meals from food photos. Keep measurements precise, instructions crystal clear, and tone practical and encouraging.",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: "text",
            text: promptText,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: recipeSchema,
        },
        store: false,
      });

      return interaction;
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 0;
      const msg = err instanceof Error ? err.message : "";
      const isDailyLimit =
        msg.includes("per day") || msg.includes("Rate limit exceeded");
      const retryable =
        !isDailyLimit && (status === 429 || status === 503 || status === 500);
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await sleep(500 * Math.pow(2, attempt - 1));
    }
  }

  throw lastError;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/recipe/generate", async (req, res) => {
  try {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      res.status(500).json({
        error:
          "Gemini API key is not configured. Please add GEMINI_API_KEY in .env or Settings > Secrets.",
      });
      return;
    }

    const body = req.body as {
      imageBase64?: string;
      mimeType?: string;
      servings?: number;
      dietaryFocus?: string;
    };

    if (!body?.imageBase64 || typeof body.imageBase64 !== "string") {
      res.status(400).json({ error: "Please provide a food photo to analyze." });
      return;
    }

    const rawMime =
      typeof body.mimeType === "string" && body.mimeType.startsWith("image/")
        ? body.mimeType
        : "image/jpeg";

    const cleanBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
    if (!cleanBase64 || cleanBase64.length < 32) {
      res.status(400).json({ error: "The uploaded image appears empty or invalid." });
      return;
    }

    const targetServings =
      typeof body.servings === "number" && body.servings >= 1 && body.servings <= 12
        ? Math.round(body.servings)
        : 2;

    const dietaryFocus =
      typeof body.dietaryFocus === "string" ? body.dietaryFocus.trim() : "Standard";

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const interaction = await createRecipeWithRetry(
      ai,
      rawMime,
      cleanBase64,
      targetServings,
      dietaryFocus,
    );

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({
        error: "Could not read a recipe from that photo. Please try another image.",
      });
      return;
    }

    const parsed = JSON.parse(rawJson) as Record<string, unknown>;

    if (parsed.isFood === false) {
      res.status(422).json({
        error:
          (typeof parsed.notFoodReason === "string" && parsed.notFoodReason.trim()) ||
          "That photo does not appear to contain food. Try uploading a clear picture of a dish or meal.",
      });
      return;
    }

    res.json({ recipe: parsed });
  } catch (err: unknown) {
    console.error("Recipe generation error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate recipe.";
    const status =
      typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: number }).status)
        : 500;

    if (status === 403 || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
      res.status(status === 403 ? 403 : 400).json({
        error:
          "API key verification failed. Please check GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    if (
      status === 429 ||
      message.includes("RESOURCE_EXHAUSTED") ||
      message.includes("Rate limit exceeded")
    ) {
      const isDaily =
        message.includes("per day") || message.includes("Free Tier");
      res.status(429).json({
        error: isDaily
          ? "Your Gemini API key reached the Free Tier daily limit (20 requests/day). Please wait, use another key in .env, or upgrade in Settings > Secrets."
          : "Too many recipe requests right now. Please wait a moment and try again.",
      });
      return;
    }

    res.status(500).json({
      error: "We couldn't analyze that photo right now. Please try again in a moment.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
