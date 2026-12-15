import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vitestBin = path.join(root, "node_modules", "vitest", "vitest.mjs");

interface CaseRun {
  label: string;
  status: number | null;
}

function runCase(label: string, testFile: string): CaseRun {
  console.log(`\n▶ ${label}：${testFile}`);
  const result = spawnSync(
    process.execPath,
    [
      vitestBin,
      "run",
      testFile,
      "--config",
      "vitest.bug-case.config.ts",
    ],
    {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        NO_COLOR: "1",
        VITEST_CACHE_DIR: path.join(root, ".vite-cache-bug-case"),
      },
    },
  );

  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  if (result.error) {
    console.error(`无法启动 Vitest：${result.error.message}`);
  }
  return { label, status: result.status };
}

const buggy = runCase(
  "AI 初版（预期失败）",
  "examples/ai-bug-case/buggy.test.ts",
);
const fixed = runCase(
  "修复后（预期通过）",
  "examples/ai-bug-case/fixed.test.ts",
);

const reproduced = buggy.status !== 0;
const fixedPassed = fixed.status === 0;

console.log("\n== 结果 ==");
console.log(
  `AI 初版测试失败（复现 bug）：${reproduced ? "是" : "否"}（${buggy.label}）`,
);
console.log(
  `修复后测试通过：${fixedPassed ? "是" : "否"}（${fixed.label}）`,
);

if (!reproduced || !fixedPassed) {
  process.exitCode = 1;
}
