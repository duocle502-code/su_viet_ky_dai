import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODELS } from "../constants";

export async function callGeminiAI(prompt: string, apiKey: string, modelId: string): Promise<string> {
  if (!apiKey) {
    throw new Error("Vui lòng cấu hình API Key trong phần cài đặt.");
  }

  const modelsToTry = [
    modelId,
    ...GEMINI_MODELS.map(m => m.id).filter(id => id !== modelId)
  ];

  let lastError: any = null;

  for (const currentModel of modelsToTry) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: currentModel,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        }
      });

      const text = response.text;
      if (text) return text;
    } catch (error: any) {
      console.error(`Lỗi với model ${currentModel}:`, error);
      lastError = error;
      // Nếu lỗi là 429 (Rate limit) hoặc lỗi model không tồn tại, thử model tiếp theo
      if (error.message?.includes("429") || error.message?.includes("not found")) {
        continue;
      }
      // Nếu là lỗi API Key không hợp lệ, dừng lại luôn
      if (error.message?.includes("API key not valid")) {
        throw new Error("API Key không hợp lệ. Vui lòng kiểm tra lại.");
      }
    }
  }

  throw lastError || new Error("Không thể kết nối với AI. Vui lòng thử lại sau.");
}

export async function getHistoryHint(word: string, clue: string, apiKey: string, modelId: string): Promise<string> {
  const prompt = `Bạn là một giáo viên lịch sử Việt Nam. 
  Người chơi đang giải ô chữ. 
  Từ cần tìm là: "${word}"
  Gợi ý hiện tại là: "${clue}"
  Hãy đưa ra một gợi ý thông minh, mang tính chất dẫn dắt lịch sử mà không nói trực tiếp đáp án. 
  Gợi ý nên ngắn gọn (dưới 50 từ) và thú vị.`;
  
  return callGeminiAI(prompt, apiKey, modelId);
}

export async function getDetailedInfo(word: string, apiKey: string, modelId: string): Promise<string> {
  const prompt = `Hãy cung cấp thông tin chi tiết và thú vị về nhân vật hoặc sự kiện lịch sử: "${word}". 
  Thông tin bao gồm: bối cảnh, ý nghĩa lịch sử và một sự thật thú vị ít người biết. 
  Định dạng bằng Markdown, ngôn ngữ tiếng Việt, giọng văn hào hùng.`;
  
  return callGeminiAI(prompt, apiKey, modelId);
}
