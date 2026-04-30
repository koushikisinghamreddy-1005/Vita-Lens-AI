import { Platform } from "react-native";

// Use EXPO_PUBLIC_ prefix so it's accessible in the client-side bundle on web
const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('[Gemini] API Key is MISSING on the client side. Ensure EXPO_PUBLIC_GEMINI_API_KEY is set in Secrets.');
}

// Using direct fetch to bypass client-side security restrictions in the SDK
const MODEL_NAME = "gemini-1.5-flash";

async function geminiFetch(
  payload: any,
  useVision: boolean = false
): Promise<any> {
  // Try calling the Gemini API directly first if the key is available on the client
  if (apiKey) {
    // Prefixing with 'models/' explicitly can help with 404s
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      } else {
        const err = await response.json().catch(() => ({}));
        console.warn('[Gemini Direct] Failed:', response.status, err);
        if (response.status === 403) {
          console.error('[Gemini Direct] 403 Permission Denied. Check API key and regional availability.');
        }
      }
    } catch (e) {
      console.warn('[Gemini Direct] Network Error:', e);
    }
  } else {
    console.log('[Gemini Client] No public API key found, skipping direct call and trying proxy...');
  }

  // Fallback: Call our own server-side API route which uses the Secret key securely
  try {
    const apiResponse = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json().catch(() => ({}));
      console.error('[Proxy Error Data]', errorData);
      
      const errorMessage = errorData.error?.message || `Status ${apiResponse.status}`;
      
      // Handle the common "Not Found" error specifically
      if (apiResponse.status === 404) {
        throw new Error("Local API Proxy (/api/analyze) not found. This can happen if the dev server is not handling Expo API routes correctly.");
      }
      
      if (apiResponse.status === 403) {
        throw new Error(`Permission Denied (403) from AI Proxy. This usually means the GEMINI_API_KEY in Secrets is invalid or lacks permissions. Details: ${errorMessage}`);
      }
      
      throw new Error(`AI Proxy failed: ${errorMessage}`);
    }

    const result = await apiResponse.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      console.error('[API Proxy response invalid]', JSON.stringify(result, null, 2));
      throw new Error('AI Proxy returned an empty response.');
    }

    return text;
  } catch (proxyError: any) {
    console.error('[Proxy Fallback Failed]', proxyError);
    throw new Error(`AI Request Failed. Both direct and proxy paths failed. Error: ${proxyError.message}`);
  }
}

export interface MealAnalysis {
  name: string;
  allergenNotices: string[];
  totalGrams: string;
  calories: string;
  macros: { carbs: string; fat: string; protein: string };
  micronutrients: { name: string; value: string }[];
  identifiedItems: { name: string; weight: string; calories: string; macros: string }[];
  detailedAnalysis: string;
  healthyImprovements: string[];
  portionGuidance: string;
}

export interface MealPlan {
  title: string;
  description: string;
  averageDailyCalories: number;
  days: {
    dayName: string;
    meals: { type: string; name: string; calories: number }[];
  }[];
}

export interface UserProfile {
  weight?: number;
  height?: number;
  dietaryPreference?: string;
  allergies?: string;
  allergySeverity?: number;
  healthConditions?: {
    diabetes?: number;
    highBloodPressure?: number;
    highCholesterol?: number;
    pcos?: number;
    thyroidIssues?: number;
  };
}

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    allergenNotices: { type: "array", items: { type: "string" } },
    totalGrams: { type: "string" },
    calories: { type: "string" },
    macros: {
      type: "object",
      properties: {
        carbs: { type: "string" },
        fat: { type: "string" },
        protein: { type: "string" }
      },
      required: ['carbs', 'fat', 'protein']
    },
    micronutrients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          value: { type: "string" }
        },
        required: ['name', 'value']
      }
    },
    identifiedItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          weight: { type: "string" },
          calories: { type: "string" },
          macros: { type: "string" }
        },
        required: ['name', 'weight', 'calories', 'macros']
      }
    },
    detailedAnalysis: { type: "string" },
    healthyImprovements: { type: "array", items: { type: "string" } },
    portionGuidance: { type: "string" }
  },
  required: ['name', 'allergenNotices', 'totalGrams', 'calories', 'macros', 'micronutrients', 'identifiedItems', 'detailedAnalysis', 'healthyImprovements', 'portionGuidance']
};

export async function analyzeMeal(
  imageBase64: string,
  userProfile: UserProfile,
  language: string,
): Promise<MealAnalysis> {
  try {
    const prompt = `Analyze this meal image for a user with the following profile: ${JSON.stringify(userProfile)}.
    Provide a detailed nutritional analysis in ${language}.
    Return the data in a structured JSON format.`;

    const payload = {
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } }
        ]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA as any,
      }
    };

    const text = await geminiFetch(payload, true);
    return JSON.parse(text) as MealAnalysis;
  } catch (error: any) {
    console.error('[analyzeMeal] Error:', error);
    if (error.message?.includes('fetch')) {
      throw new Error('A network error occurred while connecting to the AI service. Please check your internet connection.');
    }
    throw error;
  }
}

export async function analyzeBarcode(
  barcode: string,
  offContext: string,
  productName: string,
  userProfile: UserProfile,
  language: string,
): Promise<MealAnalysis> {
  try {
    const prompt = `Analyze this barcode data: "${barcode}". 
    Context from OpenFoodFacts: "${offContext}". 
    Known name: "${productName}".
    User Profile: ${JSON.stringify(userProfile)}.
    Provide a detailed nutritional assessment in ${language}.
    Return the data in the specified JSON format.`;

    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA as any,
      }
    };

    const text = await geminiFetch(payload);
    return JSON.parse(text) as MealAnalysis;
  } catch (error: any) {
    console.error('[analyzeBarcode] Error:', error);
    if (error.message?.includes('fetch')) {
      throw new Error('A network error occurred while connecting to the AI service.');
    }
    throw error;
  }
}

export async function analyzeBarcodeImage(
  imageBase64: string,
  userProfile: UserProfile,
  language: string,
): Promise<MealAnalysis> {
  try {
    const prompt = `This image contains a product barcode or packaging. 
    Analyze the product for nutritional data for a user with profile: ${JSON.stringify(userProfile)}.
    Identify the product first, then provide a detailed nutritional analysis in ${language}.
    Return the data in the structured JSON format.`;

    const payload = {
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } }
        ]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA as any,
      }
    };

    const text = await geminiFetch(payload, true);
    return JSON.parse(text) as MealAnalysis;
  } catch (error: any) {
    console.error('[analyzeBarcodeImage] Error:', error);
    if (error.message?.includes('fetch')) {
      throw new Error('A network error occurred while connecting to the AI service.');
    }
    throw error;
  }
}

export async function generateMealPlan(
  planType: string,
  dates: string[],
  userProfile: UserProfile,
  language: string,
): Promise<MealPlan> {
  const prompt = `Generate a ${planType} meal plan for the dates: ${dates.join(', ')}.
  User Profile: ${JSON.stringify(userProfile)}.
  Language: ${language}.
  Return the plan in structured JSON.`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          averageDailyCalories: { type: "number" },
          days: {
            type: "array",
            items: {
              type: "object",
              properties: {
                dayName: { type: "string" },
                meals: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      type: { type: "string" },
                      name: { type: "string" },
                      calories: { type: "number" }
                    },
                    required: ['type', 'name', 'calories']
                  }
                }
              },
              required: ['dayName', 'meals']
            }
          }
        },
        required: ['title', 'description', 'averageDailyCalories', 'days']
      } as any,
    }
  };

  const text = await geminiFetch(payload);
  return JSON.parse(text || '{}') as MealPlan;
}

export async function translateAnalysis(
  analysis: MealAnalysis,
  targetLanguage: string,
): Promise<MealAnalysis> {
  const prompt = `Translate the following meal analysis into ${targetLanguage}: ${JSON.stringify(analysis)}.
  Maintain the exact same JSON structure.`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA as any,
    }
  };

  const text = await geminiFetch(payload);
  return JSON.parse(text || '{}') as MealAnalysis;
}
