import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini client using the environment variable
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY 
});

export async function getClinicAAResponse(userPrompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash", // High-performance flash model for free tier
      contents: userPrompt,
      config: {
        systemInstruction: 
          "You are a helpful virtual assistant for Ray International Rehab clinic. " +
          "Answer questions about our services, clinic hours, and booking information. " +
          "Do not provide personal medical diagnoses.",
        temperature: 0.5,
      },
    });

    return {
      success: true,
      text: response.text || "No response received.",
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return {
      success: false,
      error: error.message || "Failed to generate response.",
    };
  }
}
