import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPlan } from "../../src/cli/plan";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

interface PackageJson {
  scripts?: Record<string, string>;
}

const packageJson = JSON.parse(
  readFileSync(path.join(root, "package.json"), "utf8"),
) as PackageJson;

describe("workflow plan integration", () => {
  it("references existing target files and npm scripts", () => {
    const plan = buildPlan();

    for (const task of plan.tasks) {
      for (const file of task.files) {
        expect(existsSync(path.join(root, file))).toBe(true);
      }
      for (const command of task.acceptance) {
        const match = /^npm run ([\w:-]+)/.exec(command);
        const scriptName = match?.[1];
        expect(scriptName).toBeTruthy();
        if (scriptName) {
          expect(packageJson.scripts?.[scriptName]).toBeTruthy();
        }
      }
    }

    expect(plan.qualityGates.join(" ")).toContain("npm run check");
  });
});
