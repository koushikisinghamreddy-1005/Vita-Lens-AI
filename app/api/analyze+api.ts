import { ExpoRequest, ExpoResponse } from 'expo-router/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Priority: process.env.GEMINI_API_KEY (Secrets menu)
// Fallback: process.env.EXPO_PUBLIC_GEMINI_API_KEY (Env file or Secrets)
const rawKey = process.env.GEMINI_API_KEY || process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const apiKey = rawKey?.trim().replace(/^["']|["']$/g, ''); // Trim and remove potential quotes from secret
const MODEL_NAME = "gemini-1.5-flash";

export async function POST(request: ExpoRequest): Promise<ExpoResponse> {
  try {
    if (!apiKey) {
      console.error('[Analyze API] GEMINI_API_KEY is missing.');
      return ExpoResponse.json(
        { 
          error: { 
            message: "GEMINI_API_KEY is not configured on the server. Please add it to the 'Secrets' menu in AI Studio (bottom left gear icon -> Secrets)." 
          } 
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    
    // Use the official SDK
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: MODEL_NAME,
      generationConfig: body.generationConfig,
    });

    console.log(`[Analyze API] Calling Gemini SDK (${MODEL_NAME})...`);
    
    try {
      const result = await model.generateContent({
        contents: body.contents
      });
      const response = await result.response;
      const text = response.text();
      
      return ExpoResponse.json({
        candidates: [{
          content: {
            parts: [{ text }]
          }
        }]
      });
    } catch (sdkError: any) {
      console.error('[Analyze API] SDK Error:', sdkError);
      
      if (sdkError.message?.includes('403') || sdkError.status === 403) {
        return ExpoResponse.json({
          error: {
            message: "Permission Denied (403). Your API Key might be invalid, or the model is not available in your region. Check if 'Generative Language API' is enabled.",
            details: sdkError.message
          }
        }, { status: 403 });
      }
      
      throw sdkError;
    }
  } catch (error: any) {
    console.error('[Analyze API Internal Error]', error);
    return ExpoResponse.json(
      { error: { message: error.message || "Internal Server Error" } },
      { status: 500 }
    );
  }
}
