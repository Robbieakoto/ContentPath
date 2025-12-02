import { GoogleGenAI } from "@google/genai";

export type AiModificationType = 'grammar' | 'shorten' | 'expand' | 'tone_pro' | 'tone_casual' | 'hook' | 'general';

export const generateContentSuggestion = async (content: string, type: AiModificationType = 'general', customInstruction?: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("API Key is missing. Returning mock response.");
      return "Unable to generate suggestions. Please ensure API Key is configured.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    let systemInstruction = "You are an expert social media editor and ghostwriter.";
    let specificPrompt = "";

    switch (type) {
        case 'grammar':
            specificPrompt = "Fix any grammar, spelling, and punctuation errors in the following text. Keep the tone and structure exactly the same.";
            break;
        case 'shorten':
            specificPrompt = "Rewrite the following text to be more concise and punchy. Cut fluff but keep the core message.";
            break;
        case 'expand':
            specificPrompt = "Expand on the following text. Add relevant details, examples, or emotional depth to make it more engaging.";
            break;
        case 'tone_pro':
            specificPrompt = "Rewrite the following text to sound more professional, authoritative, and polished suitable for LinkedIn.";
            break;
        case 'tone_casual':
            specificPrompt = "Rewrite the following text to sound conversational, friendly, and authentic suitable for Twitter/Instagram.";
            break;
        case 'hook':
            specificPrompt = "Generate 3 irresistible opening hooks/headlines based on the following text. Output them as a bulleted list.";
            break;
        default:
            specificPrompt = customInstruction || "Improve the clarity and engagement of the following text.";
            break;
    }

    const prompt = `
      ${systemInstruction}
      
      Task: ${specificPrompt}
      
      Input Text:
      "${content}"
      
      Output ONLY the rewritten text (or list of hooks). Do not include conversational filler like "Here is the rewritten version".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No suggestions generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI service. Please try again later.";
  }
};

export const generateIdeaSuggestions = async (topic: string, category: string): Promise<string[]> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return ["API Key missing. Check configuration."];

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      You are a creative content strategist.
      Generate 5 distinct, engaging social media content ideas for the category "${category}" ${topic ? `related to the topic "${topic}"` : ''}.
      
      Return ONLY a raw JSON array of strings. Do not include markdown formatting or 'json' code blocks.
      Example: ["Idea 1", "Idea 2", "Idea 3"]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text || "[]";
    const cleanText = text.replace(/```json|```/g, '').trim();
    
    try {
        const parsed = JSON.parse(cleanText);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        // Fallback logic if JSON parsing fails
        return cleanText.split('\n').filter(line => line.length > 0).map(line => line.replace(/^[-*•]\s*/, ''));
    }

  } catch (error) {
    console.error("Gemini Idea Gen Error:", error);
    return [];
  }
};