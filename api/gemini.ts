import { GoogleGenAI, Type } from "@google/genai";

export const quizSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Tiêu đề của bộ đề" },
    multipleChoice: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "Nội dung câu hỏi (có thể dùng LaTeX)" },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "4 lựa chọn A, B, C, D"
          },
          answer: { type: Type.STRING, description: "Đáp án đúng (A, B, C hoặc D)" },
          explanation: { type: Type.STRING, description: "Lời giải chi tiết" }
        },
        required: ["question", "options", "answer", "explanation"]
      }
    },
    trueFalse: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "Nội dung phần dẫn của câu hỏi đúng sai" },
          statements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "Nội dung ý a, b, c, d" },
                isTrue: { type: Type.BOOLEAN, description: "Đúng (true) hay Sai (false)" }
              },
              required: ["text", "isTrue"]
            }
          },
          explanation: { type: Type.STRING, description: "Lời giải chi tiết" }
        },
        required: ["question", "statements", "explanation"]
      }
    },
    shortAnswer: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "Nội dung câu hỏi trả lời ngắn" },
          answer: { type: Type.STRING, description: "Đáp án ngắn (thường là số)" },
          explanation: { type: Type.STRING, description: "Lời giải chi tiết" }
        },
        required: ["question", "answer", "explanation"]
      }
    }
  },
  required: ["title", "multipleChoice", "trueFalse", "shortAnswer"]
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
      },
    });

    return res.status(200).json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
}
