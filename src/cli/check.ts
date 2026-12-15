import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

interface QualityGate {
  label: string;
  args: string[];
}

const gates: QualityGate[] = [
  {
    label: "ESLint",
    args: [path.join(projectRoot, "node_modules", "eslint", "bin", "eslint.js"), "."],
  },
  {
    label: "TypeScript 类型检查",
    args: [
      path.join(projectRoot, "node_modules", "typescript", "bin", "tsc"),
      "--noEmit",
    ],
  },
  {
    label: "Vitest",
    args: [
      path.join(projectRoot, "node_modules", "vitest", "vitest.mjs"),
      "run",
    ],
  },
];

export function runCheck(): number {
  let failed = 0;

  for (const gate of gates) {
    console.log(`\n▶ ${gate.label}`);
    const result = spawnSync(process.execPath, gate.args, {
      cwd: projectRoot,
      stdio: "inherit",
    });

    if (result.error) {
      console.error(`✗ ${gate.label} 无法启动：${result.error.message}`);
      failed += 1;
    } else if (result.status !== 0) {
      console.error(
        `✗ ${gate.label} 失败（exit ${result.status ?? "unknown"}）`,
      );
      failed += 1;
    } else {
      console.log(`✓ ${gate.label} 通过`);
    }
  }

  console.log(
    `\n${failed === 0 ? "✓ 质量门禁全部通过。" : `✗ 质量门禁失败：${failed} 项未通过。`}`,
  );
  return failed === 0 ? 0 : 1;
}
