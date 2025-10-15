import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64Data: string) => {
  const match = base64Data.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid base64 data URL format');
  }
  const mimeType = match[1];
  const data = match[2];
  return {
    inlineData: {
      mimeType,
      data,
    },
  };
};

export const generatePortrait = async (manImageBase64: string, womanImageBase64: string): Promise<string | null> => {
  const model = 'gemini-2.5-flash-image';
  
  const manImagePart = fileToGenerativePart(manImageBase64);
  const womanImagePart = fileToGenerativePart(womanImageBase64);

  const prompt = `
    Combine the two uploaded photos, one of a man and one of a woman, into a single, cohesive, and ultra-realistic portrait.

    **Crucial Instructions:**
    1.  **Preserve Faces Exactly:** Do NOT alter, morph, smooth, or change any facial features, proportions, or expressions from the original photos. The faces must remain identical to the source images.
    2.  **Harmonize Scene:** Only modify the outfits and the background to create a natural and harmonious composition.
    3.  **Pose and Mood:** Depict them in a sweet, natural, and candid pose. They should be standing close together, perhaps with a gentle gesture or natural smiles. The overall mood should be warm and affectionate.
    4.  **Background & Lighting:** Create a professional-grade background that matches the mood, such as a soft-lit studio, a gentle outdoor setting, or a cinematic environment. The lighting should be soft, professional, and create a sense of depth.
    5.  **Realism:** Maintain accurate skin tones and ensure the lighting is balanced and realistic across both individuals and the background. The final output must look like a real professional photograph, not an AI painting.
    6.  **Composition:** The final image must be in a 9:16 portrait orientation. It should feature only the two individuals from the photos. Do not add or remove any people.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        manImagePart,
        womanImagePart,
        { text: prompt },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });
  
  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.inlineData) {
      const { mimeType, data } = part.inlineData;
      return `data:${mimeType};base64,${data}`;
    }
  }

  return null;
};
