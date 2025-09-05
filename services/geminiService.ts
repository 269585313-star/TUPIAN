import { GoogleGenAI, Modality } from "@google/genai";
import type { EditedImageResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const dataUrlToParts = (dataUrl: string): { mimeType: string; data: string } | null => {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1],
    data: match[2],
  };
};

export const editImage = async (
  imageDataUrl: string,
  prompt: string,
  numberOfImages: number
): Promise<EditedImageResult[]> => {
  const imageParts = dataUrlToParts(imageDataUrl);

  if (!imageParts) {
    throw new Error("Invalid image data URL format.");
  }

  const generatePromises = Array.from({ length: numberOfImages }, () => 
    ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageParts.data,
              mimeType: imageParts.mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    })
  );

  const responses = await Promise.all(generatePromises);

  const results: EditedImageResult[] = responses.map(response => {
    const result: EditedImageResult = { image: null, text: null };

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          result.text = part.text;
        } else if (part.inlineData) {
          const mimeType = part.inlineData.mimeType;
          const base64ImageBytes: string = part.inlineData.data;
          result.image = `data:${mimeType};base64,${base64ImageBytes}`;
        }
      }
    }

    if (!result.image) {
      throw new Error("The AI did not return an image. It might have refused the request based on safety policies. Please try a different prompt or image.");
    }
    
    return result;
  });

  return results;
};