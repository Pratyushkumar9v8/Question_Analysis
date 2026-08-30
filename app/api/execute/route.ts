import { NextRequest, NextResponse } from "next/server";
import { TestGenerator, TestCase } from "@/lib/ai/verification/tests";
import { CodeExecutor, CandidateExecution } from "@/lib/ai/verification/code";

const testGen = new TestGenerator();
const executor = new CodeExecutor();

export async function POST(req: NextRequest) {
  try {
    const { code, extractedData, models } = await req.json();

    if (!extractedData) {
      return NextResponse.json({ error: "Missing extractedData" }, { status: 400 });
    }

    const oracleData = await testGen.generate(extractedData);
    
    if (!oracleData || oracleData.testCases.length === 0) {
      return NextResponse.json({ error: "Could not generate tests for this problem." }, { status: 400 });
    }

    const testCases = oracleData.testCases;
    const isSQL = extractedData.classification.some((t: string) => t.toLowerCase().includes("sql"));

    // Run oracle reference code to get expected outputs
    const oracleResults = await executor.execute(oracleData.referenceCode, testCases, oracleData.sqlSetupScript);
    
    const validatedTestCases: TestCase[] = oracleResults.map(r => ({
      ...r.test,
      expectedOutput: r.status === "Passed" ? (r.actualOutput || r.test.expectedOutput) : r.test.expectedOutput
    }));

    if (models && Array.isArray(models)) {
      const candidateExecutions: CandidateExecution[] = [];
      const uniqueCodes = new Set<string>();

      for (const m of models) {
        if (!m.candidateCode || uniqueCodes.has(m.candidateCode)) continue;
        uniqueCodes.add(m.candidateCode);

        const execResults = await executor.execute(m.candidateCode, validatedTestCases, oracleData.sqlSetupScript);
        const overallStatus = execResults.every(r => r.passed) ? "Passed" : "Failed";
        
        candidateExecutions.push({
          provider: m.provider,
          code: m.candidateCode,
          results: execResults,
          overallStatus
        });
      }

      const primaryResults = candidateExecutions.length > 0 ? candidateExecutions[0].results : [];
      return NextResponse.json({ testCases: validatedTestCases, executionResults: primaryResults, candidateExecutions }, { status: 200 });
    }

    // Fallback if no models array
    if (code) {
      const executionResults = await executor.execute(code, validatedTestCases, oracleData.sqlSetupScript);
      return NextResponse.json({ testCases: validatedTestCases, executionResults }, { status: 200 });
    }

    return NextResponse.json({ error: "No code provided to execute." }, { status: 400 });

  } catch (error: any) {
    console.error("Execution API error:", error);
    return NextResponse.json({ error: error.message || "Execution failed" }, { status: 500 });
  }
}
