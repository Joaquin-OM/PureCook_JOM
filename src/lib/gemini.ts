import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { Recipe } from "./schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const recipeSchema = {
  type: Type.OBJECT,
  description: "A successfully extracted recipe.",
  properties: {
    title: { type: Type.STRING, description: "The name of the recipe." },
    activeTimeMinutes: { type: Type.NUMBER, description: "Active preparation time in minutes." },
    totalTimeMinutes: { type: Type.NUMBER, description: "Total time in minutes including fermentation, baking, etc." },
    servings: { type: Type.NUMBER, description: "Number of servings or yield." },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Ingredient name." },
          amount: { type: Type.NUMBER, description: "Numeric amount (e.g., 200). Use 1 if unquantifiable." },
          unit: { type: Type.STRING, description: "Unit (e.g., g, ml, cups, tbsp). Leave empty if none." },
          originalString: { type: Type.STRING, description: "The exact original string from the recipe/image." }
        },
        required: ["name", "amount", "unit", "originalString"]
      }
    },
    instructions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING, description: "Short title for the step, e.g., 'AUTÓLISIS'" },
          description: { type: Type.STRING, description: "Detailed instruction text." },
          timerMinutes: { type: Type.NUMBER, description: "If a specific duration is mentioned (e.g., 'cook for 5 mins', 'ferment 24h'), extract it in minutes. Otherwise null." }
        },
        required: ["stepNumber", "description"]
      }
    }
  },
  required: ["title", "ingredients", "instructions", "servings"]
};

export async function parseRecipeFromTextOrUrl(content: string): Promise<Omit<Recipe, 'id' | 'lastModified'>> {
  try {
    const isUrl = content.startsWith('http://') || content.startsWith('https://');
    
    const prompt = isUrl 
      ? `Extract the recipe from this URL: ${content}. Translate everything to Spanish if it is not already. Search for the recipe content using google search.`
      : `Extract the recipe from this text: \n\n${content}\n\n Translate everything to Spanish if it is not already.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true },
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });

    const data = JSON.parse(response.text?.trim() || '{}');
    return formatParsedRecipe(data);
  } catch (error: any) {
    handleGeminiError(error);
    throw error;
  }
}

export async function parseRecipeFromImage(base64Image: string, mimeType: string): Promise<Omit<Recipe, 'id' | 'lastModified'>> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { inlineData: { data: base64Image, mimeType } },
        "Extract the recipe from this image. Translate everything to Spanish if it is not already."
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });

    const data = JSON.parse(response.text?.trim() || '{}');
    return formatParsedRecipe(data);
  } catch (error: any) {
    handleGeminiError(error);
    throw error;
  }
}

function handleGeminiError(error: any) {
  console.error("Gemini API Error:", error);
  const errorStr = JSON.stringify(error);
  if (errorStr.includes("RESOURCE_EXHAUSTED") || errorStr.includes("429") || error?.status === "RESOURCE_EXHAUSTED") {
    // We throw a specific error type or message that the UI can catch
    const customError = new Error("BILLING_EXHAUSTED");
    (customError as any).originalError = error;
    throw customError;
  }
}

function formatParsedRecipe(data: any): Omit<Recipe, 'id' | 'lastModified'> {
  return {
    ...data,
    ingredients: (data.ingredients || []).map((i: any, index: number) => ({
      id: `ing-${index}`,
      ...i
    })),
    instructions: (data.instructions || []).map((i: any, index: number) => ({
      id: `inst-${index}`,
      ...i
    }))
  };
}
