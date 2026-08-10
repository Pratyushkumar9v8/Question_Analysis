import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt } = body;

    if (!prompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }

    // Call Gemini API to solve the problem
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert competitive programmer and software engineer. Solve the given coding problem, explain the reasoning step-by-step, and provide the solution in a clean code block.",
      }
    });

    if (response.text) {
      // Mocking the structure expected by the frontend
      return NextResponse.json({
        messages: [{ role: "assistant", content: response.text }]
      }, { status: 200 });
    } else {
      return NextResponse.json({ error: "Failed to generate solution" }, { status: 500 });
    }

  } catch (error: any) {
    console.error("Solve API error:", error);
    return NextResponse.json({ error: error.message || "Failed to solve" }, { status: 500 });
  }
}
