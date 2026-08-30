import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedData } from "@/lib/store";

export interface TestCase {
  input: string;
  expectedOutput: string;
  type: string;
  isHidden: boolean;
}

export interface OracleData {
  testCases: TestCase[];
  referenceCode: string; // Python reference code OR Reference SQL query
  sqlSetupScript?: string; // Schema creation and INSERT statements for SQL
}

export class TestGenerator {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async generate(extractedData: ExtractedData): Promise<OracleData | null> {
    const isCoding = extractedData.classification.some(t => 
      t.toLowerCase().includes("coding") || t.toLowerCase().includes("dsa")
    );
    const isSQL = extractedData.classification.some(t => 
      t.toLowerCase().includes("sql")
    );

    if (!isCoding && !isSQL) return null;

    let prompt = "";
    
    if (isSQL) {
      prompt = `You are a strict DB QA engineer.
Problem: ${extractedData.problemStatement}
Constraints/Schema context: ${extractedData.constraints.join(", ")}

Task 1: Generate a 'sqlSetupScript' containing SQLite CREATE TABLE statements and some INSERT statements representing a robust test state.
Task 2: Generate a 'referenceCode' which is a correct SQLite query that solves the problem.
Task 3: We don't need traditional input/output test cases for SQL, just return one dummy test case where 'input' is empty and 'expectedOutput' is empty (we will use the reference query's output as expected).`;
    } else {
      prompt = `You are a strict QA engineer.
Problem: ${extractedData.problemStatement}
Constraints: ${extractedData.constraints.join(", ")}
Input/Output Format: ${extractedData.inputOutput}

Task 1: Generate a simple, brute-force, obviously correct Python 3 reference solution.
Task 2: Generate 5 diverse test cases (including normal, edge, and boundary cases) for stdin/stdout.`;
    }

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3.1-pro",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              referenceCode: { type: Type.STRING },
              sqlSetupScript: { type: Type.STRING },
              testCases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    input: { type: Type.STRING },
                    expectedOutput: { type: Type.STRING },
                    type: { type: Type.STRING },
                    isHidden: { type: Type.BOOLEAN }
                  },
                  required: ["input", "expectedOutput", "type", "isHidden"]
                }
              }
            },
            required: ["referenceCode", "testCases"]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text) as OracleData;
      }
    } catch (error) {
      console.error("Test generation error:", error);
    }
    
    return null;
  }
}
