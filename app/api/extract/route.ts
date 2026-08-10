import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const additionalPrompt = formData.get("prompt") as string | null;

    if (!file && !additionalPrompt) {
      return NextResponse.json({ error: "No input provided" }, { status: 400 });
    }

    const parts: any[] = [];
    
    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64Data = buffer.toString("base64");
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    }

    parts.push({
      text: `You are an expert AI system extracting coding question details.
${additionalPrompt ? `\nTEXT PROVIDED BY USER: \n"${additionalPrompt}"\nPlease incorporate this text into your extraction along with the image (if any).\n` : ""}
Extract the following details carefully:
1. 'problemStatement': The core question or problem description. (String)
2. 'constraints': A list of mathematical or logical constraints. If none are found, return an empty array. (Array of Strings)
3. 'inputOutput': A combined summary of the Input Format and Output Format. Describe it cleanly. (String)
4. 'options': A list of multiple choice options if it is an MCQ. E.g. ['A. O(N)', 'B. O(N log N)']. If there are no options, return an empty array. (Array of Strings)
5. 'classification': A list of 2-5 tags classifying the problem (e.g., 'DSA', 'Array', 'SQL', 'Medium', 'Hard'). (Array of Strings)`
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [
        {
          role: "user",
          parts: parts
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            problemStatement: { type: Type.STRING },
            constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
            inputOutput: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            classification: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["problemStatement", "constraints", "inputOutput", "options", "classification"]
        }
      }
    });

    if (response.text) {
        const data = JSON.parse(response.text);
        return NextResponse.json({ data }, { status: 200 });
    } else {
        return NextResponse.json({ error: "No response text generated." }, { status: 500 });
    }

  } catch (error: any) {
    console.error("Extraction error:", error);
    return NextResponse.json({ error: error.message || "Failed to extract data" }, { status: 500 });
  }
}
