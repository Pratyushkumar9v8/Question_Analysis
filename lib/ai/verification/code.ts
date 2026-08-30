import { TestCase } from "./tests";

export interface ExecutionResult {
  test: TestCase;
  passed: boolean;
  actualOutput: string;
  memory: number;
  time: number;
  error?: string;
  status: "Passed" | "Failed" | "Compilation Error" | "Runtime Error" | "Time Limit Exceeded" | "Memory Limit Exceeded";
}

export interface CandidateExecution {
  provider: string;
  code: string;
  results: ExecutionResult[];
  overallStatus: "Passed" | "Failed";
}

export class CodeExecutor {
  private getLanguageMapping(code: string): { language: string, version: string } {
    const lowerCode = code.toLowerCase();
    if (lowerCode.includes("select ") && lowerCode.includes(" from ")) return { language: "sqlite3", version: "3.36.0" };
    if (code.includes("#include <iostream>")) return { language: "cpp", version: "10.2.0" };
    if (code.includes("public static void main")) return { language: "java", version: "15.0.2" };
    if (code.includes("def ") || code.includes("import sys")) return { language: "python", version: "3.10.0" };
    if (code.includes("console.log") && !code.includes("interface ")) return { language: "javascript", version: "18.15.0" };
    return { language: "python", version: "3.10.0" };
  }

  async execute(code: string, testCases: TestCase[], sqlSetupScript?: string): Promise<ExecutionResult[]> {
    const { language, version } = this.getLanguageMapping(code);
    const results: ExecutionResult[] = [];

    for (const test of testCases) {
      try {
        let files = [];
        
        if (language === "sqlite3") {
          files = [{ 
            name: "main.sql", 
            content: `${sqlSetupScript || ""}\n.headers on\n.mode csv\n${code};\n` 
          }];
        } else {
          files = [{ 
            name: `main.${language === 'python' ? 'py' : language}`, 
            content: code 
          }];
        }

        const response = await fetch("https://emkc.org/api/v2/piston/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language,
            version,
            files,
            stdin: language === "sqlite3" ? "" : test.input,
            compile_timeout: 10000,
            run_timeout: 3000,
            compile_memory_limit: -1,
            run_memory_limit: -1
          })
        });

        if (!response.ok) {
          throw new Error("Piston API failed");
        }

        const data = await response.json();
        
        let status: ExecutionResult["status"] = "Passed";
        let actualOutput = "";
        let error = "";
        let passed = false;

        if (data.compile?.code !== 0 && data.compile?.stderr) {
          status = "Compilation Error";
          error = data.compile.stderr;
        } else if (data.run?.code !== 0 && language !== "sqlite3") {
          status = "Runtime Error";
          error = data.run.stderr || data.run.stdout;
        } else if (data.run?.signal === "SIGKILL") {
          status = "Time Limit Exceeded";
          error = "Execution timed out";
        } else {
          actualOutput = data.run.stdout.trim();
          
          if (data.run?.stderr && language === "sqlite3" && data.run.stderr.toLowerCase().includes("error")) {
             status = "Runtime Error";
             error = data.run.stderr;
          } else {
             passed = actualOutput === test.expectedOutput.trim();
             if (!passed) status = "Failed";
          }
        }

        results.push({ test, passed, actualOutput, status, error, time: 0, memory: 0 });

      } catch (err: any) {
        results.push({ test, passed: false, actualOutput: "", status: "Runtime Error", error: err.message, time: 0, memory: 0 });
      }
    }

    return results;
  }
}
