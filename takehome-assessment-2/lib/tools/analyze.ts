import { tool } from "ai";
import { z } from "zod";
import { spawnSync } from "child_process";

export const analyzeTool = tool({
  description:
    "Execute Python code for data analysis, calculations, or processing. The LLM writes Python code, and this tool runs it and returns the output.",

  parameters: z.object({
    code: z.string().min(1).describe("Python code to execute"),
  }),

  execute: async ({ code }) => {
    try {
      const result = spawnSync("python", ["-c", code], {
        timeout: 10_000, 
        encoding: "utf-8",
        maxBuffer: 10 * 1024 * 1024, 
      });

      if (result.error) {
        return {
          stdout: "",
          stderr: result.error.message,
          exitCode: 1,
        };
      }

      return {
        stdout: result.stdout ?? "",
        stderr: result.stderr ?? "",
        exitCode: result.status ?? 0,
      };
    } catch (error) {
      return {
        stdout: "",
        stderr:
          error instanceof Error
            ? error.message
            : "Unknown error during Python execution",
        exitCode: 1,
      };
    }
  },
});
