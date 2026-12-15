#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { runCheck } from "./check";
import { buildPlan, renderPlanText } from "./plan";
import {
  buildChangeReport,
  collectChangedFiles,
  renderChangeReport,
} from "./report";

function getFlag(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index === -1) {
    return undefined;
  }
  return args[index + 1];
}

function printHelp(): void {
  console.log(`agentic-dev-workflow CLI

用法：
  tsx src/cli/index.ts plan
      输出确定性的任务拆解。

  tsx src/cli/index.ts check
      依次执行 ESLint、TypeScript 类型检查和 Vitest。

  tsx src/cli/index.ts report [--base <git-ref>] [--out <file>]
      根据 git diff 生成变更说明，包含风险与未覆盖点。
      默认基准为 HEAD；推荐命令：npm run report -- --base HEAD~1 --out reports/change-report.md

通过 npm scripts 使用的快捷命令：
  npm run check        lint + typecheck + test
  npm run demo:plan    输出任务拆解
  npm run demo:worktree 创建两个 worktree 并行测试并清理
  npm run demo:bug-case 复现 AI bug 并验证修复后的测试
  npm run report       生成变更说明`);
}

function printReport(args: string[]): number {
  const base = getFlag(args, "--base") ?? "HEAD";
  const out = getFlag(args, "--out");

  try {
    const files = collectChangedFiles({ base });
    const markdown = renderChangeReport(buildChangeReport(files, base));
    if (out) {
      mkdirSync(path.dirname(out), { recursive: true });
      writeFileSync(out, `${markdown}\n`, "utf8");
      console.log(`变更说明已写入 ${out}`);
    } else {
      console.log(markdown);
    }
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

function main(): number {
  const [command, ...args] = process.argv.slice(2);
  switch (command) {
    case "plan":
      console.log(renderPlanText(buildPlan()));
      return 0;
    case "check":
      return runCheck();
    case "report":
      return printReport(args);
    default:
      printHelp();
      return command ? 1 : 0;
  }
}

process.exitCode = main();
