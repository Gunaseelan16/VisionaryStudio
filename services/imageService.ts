
import { AspectRatio, UploadedImage } from "./types.ts";

/**
 * Generates an image using the Google Gemini API.
 * Uses gemini-2.5-flash-image which supports both text-to-image and image-to-image/editing.
 */
export async function generateImage(
  prompt: string, 
  aspectRatio: AspectRatio = "1:1",
  uploadedImages: UploadedImage[] = []
): Promise<string> {
  // The API key must be obtained exclusively from the environment variable process.env.API_KEY.
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please ensure API_KEY is set in your environment variables.");
  }

  // Always use new GoogleGenAI({apiKey: process.env.API_KEY});
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    // Construct the parts for the content: text prompt + optional images
    const parts: any[] = [{ text: prompt }];
    
    // If uploaded images exist, add them to the parts for style reference or editing
    for (const img of uploadedImages) {
      parts.push({
        inlineData: {
          data: img.data,
          mimeType: img.mimeType
        }
      });
    }

    // Call generateContent with the gemini-2.5-flash-image model
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        }
      },
    });

    // The output response may contain both image and text parts; iterate through all parts to find the image.
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          const mimeType = part.inlineData.mimeType;
          return `data:${mimeType};base64,${base64Data}`;
        }
      }
    }

    throw new Error("No image data was generated. Please try a more descriptive prompt.");
  } catch (error: any) {
    console.error('Gemini Synthesis Error:', error);
    
    // Provide user-friendly messages for common API errors
    if (error.message?.includes('429')) {
      throw new Error("Rate limit exceeded. Please wait a moment and try again.");
    }
    
    throw new Error(error.message || "Synthesis failed. Please verify your connection and API key.");
  }
}
