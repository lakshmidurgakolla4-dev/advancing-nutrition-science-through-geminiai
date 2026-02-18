
import { GoogleGenAI, Type } from "@google/genai";
import { FoodAnalysis, MealPlanResponse, Recipe, ModelInfo, AIConfig } from "./types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const DEFAULT_CONFIG: AIConfig = {
  temperature: 1.0,
};

export const PROMPT_TEMPLATES = {
  nutritional_info: {
    input_variables: ["food_items"],
    template: "Provide detailed nutritional information for the following food items: {food_items}. Include macronutrients (protein, fat, carbohydrates), micronutrients (vitamins, minerals), and calorie content."
  },
  meal_planner: {
    input_variables: ["preferences"],
    template: "Create a 7-day personalized meal plan based on these user characteristics: {preferences}. Include breakfast, lunch, dinner, and one snack for each day. Provide a comprehensive grocery list. Ensure each meal has basic macro information and a unique ID."
  }
};

const renderTemplate = (templateKey: keyof typeof PROMPT_TEMPLATES, variables: Record<string, string>) => {
  let rendered = PROMPT_TEMPLATES[templateKey].template;
  Object.entries(variables).forEach(([key, value]) => {
    rendered = rendered.replace(`{${key}}`, value);
  });
  return rendered;
};

const sanitizeJSON = (text: string) => {
  // Remove potential markdown wrappers
  return text.replace(/```json/g, "").replace(/```/g, "").trim();
};

export const getNutritionalInfoResponse = async (
  inputData: { food_items: string } | null,
  config: AIConfig = DEFAULT_CONFIG
): Promise<FoodAnalysis | string> => {
  if (!inputData || !inputData.food_items || inputData.food_items.trim() === "") {
    return "Error: No food items provided.";
  }

  try {
    const analysis = await analyzeFood(inputData.food_items, config);
    return analysis;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Error: Failed to generate nutritional information. Please verify your metabolic profile data.";
  }
};

export const listAvailableModels = async (): Promise<ModelInfo[]> => {
  const ai = getAI();
  try {
    const response = await ai.models.list();
    if (response && (response as any).models) {
      return (response as any).models as ModelInfo[];
    }
    return Array.isArray(response) ? response : [];
  } catch (error) {
    console.error("Error listing models:", error);
    return [];
  }
};

export const analyzeFood = async (
  input: string | { data: string; mimeType: string },
  config: AIConfig = DEFAULT_CONFIG
): Promise<FoodAnalysis> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  
  const basePrompt = typeof input === 'string' 
    ? renderTemplate('nutritional_info', { food_items: input })
    : "Provide detailed nutritional information for the scanned item. Include macronutrients (protein, fat, carbohydrates), micronutrients (vitamins, minerals), and calorie content.";

  const systemSuffix = " Output must be in strictly valid JSON format matching the requested schema.";

  const parts = typeof input === 'string' 
    ? [{ text: basePrompt + systemSuffix }]
    : [{ inlineData: input }, { text: basePrompt + systemSuffix }];

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts }],
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { 
                type: Type.OBJECT, 
                properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } },
                required: ['amount', 'unit', 'name']
              },
              fat: { 
                type: Type.OBJECT, 
                properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } },
                required: ['amount', 'unit', 'name']
              },
              carbs: { 
                type: Type.OBJECT, 
                properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } },
                required: ['amount', 'unit', 'name']
              },
            },
            required: ['protein', 'fat', 'carbs']
          },
          micros: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                unit: { type: Type.STRING }
              },
              required: ['name', 'amount', 'unit']
            }
          },
          healthScore: { type: Type.NUMBER },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['name', 'calories', 'macros', 'micros', 'healthScore', 'tips']
      }
    }
  });

  return JSON.parse(sanitizeJSON(response.text || "{}"));
};

export const generateMealPlan = async (
  preferences: string,
  config: AIConfig = DEFAULT_CONFIG
): Promise<MealPlanResponse> => {
  const ai = getAI();
  const basePrompt = renderTemplate('meal_planner', { preferences });
  const systemSuffix = " Output must be in JSON format.";

  const mealSchema = {
    type: Type.OBJECT, 
    properties: { 
      id: { type: Type.STRING },
      title: { type: Type.STRING }, 
      calories: { type: Type.NUMBER }, 
      protein: { type: Type.STRING }, 
      carbs: { type: Type.STRING }, 
      fat: { type: Type.STRING }, 
      description: { type: Type.STRING } 
    },
    required: ['id', 'title', 'calories', 'protein', 'carbs', 'fat', 'description']
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: basePrompt + systemSuffix }] }],
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                meals: {
                  type: Type.OBJECT,
                  properties: {
                    breakfast: mealSchema,
                    lunch: mealSchema,
                    dinner: mealSchema,
                    snack: mealSchema
                  },
                  required: ['breakfast', 'lunch', 'dinner', 'snack']
                }
              },
              required: ['day', 'meals']
            }
          },
          groceryList: { type: Type.ARRAY, items: { type: Type.STRING } },
          totalWeeklyCalories: { type: Type.NUMBER }
        },
        required: ['days', 'groceryList', 'totalWeeklyCalories']
      }
    }
  });

  return JSON.parse(sanitizeJSON(response.text || "{}"));
};

export const getRecipe = async (
  mealTitle: string, 
  preferences: string,
  config: AIConfig = DEFAULT_CONFIG
): Promise<Recipe> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: `Generate a detailed recipe for "${mealTitle}" considering these dietary constraints: ${preferences}. Include ingredients with amounts and step-by-step instructions. JSON format only.` }] }],
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prepTime: { type: Type.STRING },
          cookTime: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item: { type: Type.STRING },
                amount: { type: Type.STRING }
              },
              required: ['item', 'amount']
            }
          },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['prepTime', 'cookTime', 'ingredients', 'instructions']
      }
    }
  });
  return JSON.parse(sanitizeJSON(response.text || "{}"));
};

export const coachChat = async (
  history: {role: string, parts: {text: string}[]}[], 
  message: string,
  config: AIConfig = DEFAULT_CONFIG
) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: history as any,
    config: {
      ...config,
      systemInstruction: 'You are NutriAI Clinical Coach. You provide evidence-based, scientifically accurate nutrition advice. You are empathetic but professional, acting as a virtual nutrition expert for a high-end wellness platform. Focus on metabolic health and longevity.'
    }
  });
  return await chat.sendMessageStream({ message });
};
