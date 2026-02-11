
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Strictly follow initialization guidelines for GoogleGenAI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePrivacyPolicy = async (appName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a professional, Google Play Store compliant Privacy Policy for an Android app named "${appName}". 
      Focus on:
      - Location tracking (Foreground/Background)
      - SMS usage for SOS
      - Contact list access
      - Firebase data storage
      - No third-party data selling
      - User consent and data deletion rights.
      Output in clear Markdown format.`,
    });
    // Fix: Directly return the .text property
    return response.text;
  } catch (error) {
    console.error("Error generating privacy policy:", error);
    return "Failed to generate privacy policy. Please check your API key.";
  }
};

export const generateComplianceExplanation = async (features: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `As an Android Security Engineer, explain how an SOS app with the following features: "${features}" stays compliant with Google Play Policies regarding Personal and Sensitive User Data. Focus on Permissions (SMS, Location) and Prominent Disclosure.`,
    });
    // Fix: Directly return the .text property
    return response.text;
  } catch (error) {
    console.error("Error generating compliance explanation:", error);
    return "Failed to generate explanation.";
  }
};
