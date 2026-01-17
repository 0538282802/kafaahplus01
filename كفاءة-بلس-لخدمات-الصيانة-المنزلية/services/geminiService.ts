
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const diagnoseProblem = async (description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `أنت خبير صيانة منزلية. قم بتشخيص المشكلة التالية: "${description}".
      يجب أن تكون الاستجابة بصيغة JSON فقط، مع الحقول التالية باللغة العربية:
      - diagnosis: نص التشخيص (سلسلة نصية).
      - estimatedCost: رقم يمثل التكلفة التقديرية بالريال.
      - needsSpareParts: قيمة بولية (true أو false).
      - advice: نصيحة قصيرة للمستخدم.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosis: { type: Type.STRING, description: "التشخيص المبدئي للمشكلة" },
            estimatedCost: { type: Type.NUMBER, description: "التكلفة التقديرية للخدمة" },
            needsSpareParts: { type: Type.BOOLEAN, description: "هل تحتاج قطع غيار؟" },
            advice: { type: Type.STRING, description: "نصيحة سريعة للمستخدم" }
          },
          required: ["diagnosis", "estimatedCost", "needsSpareParts", "advice"]
        }
      }
    });

    // Added safety check for response.text which can be undefined
    const responseText = response.text || "{}";
    const text = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(text);
    
    // التأكد من أن جميع الحقول سلاسل نصية أو أرقام كما هو متوقع
    return {
      diagnosis: String(data.diagnosis || "تشخيص غير متوفر حالياً"),
      estimatedCost: Number(data.estimatedCost || 100),
      needsSpareParts: Boolean(data.needsSpareParts),
      advice: String(data.advice || "يرجى الحذر حتى وصول الفني")
    };
  } catch (error) {
    console.error("Gemini diagnosis failed:", error);
    return null;
  }
};
