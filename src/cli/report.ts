import { execFileSync } from "node:child_process";

export interface ChangedFile {
  status: string;
  path: string;
  oldPath?: string;
}

export interface RiskNote {
  path: string;
  level: "高" | "中" | "低";
  reason: string;
}

export interface ChangeReport {
  base: string;
  files: ChangedFile[];
  risks: RiskNote[];
  uncovered: string[];
  checklist: string[];
}

interface RiskRule {
  pattern: RegExp;
  level: RiskNote["level"];
  reason: string;
}

const RISK_RULES: RiskRule[] = [
  {
    pattern: /(^|\/)\.env(\.|$)/,
    level: "高",
    reason: "环境变量/密钥文件，禁止提交",
  },
  {
    pattern: /^\.github\/workflows\//,
    level: "高",
    reason: "CI 流程变更，会影响所有分支",
  },
  {
    pattern: /^(package\.json|package-lock\.json)$/,
    level: "中",
    reason: "依赖或脚本变更，需要重新安装并验证",
  },
  {
    pattern: /^(AGENTS\.md|CLAUDE\.md)$/,
    level: "中",
    reason: "Agent 规则变更，会影响后续协作",
  },
  {
    pattern: /^src\//,
    level: "中",
    reason: "业务代码变更，需要同步测试与评审",
  },
];

export function parseNameStatus(output: string): ChangedFile[] {
  const files: ChangedFile[] = [];
  for (const line of output.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }
    const parts = line.split("\t");
    const status = parts[0] ?? "";
    if (status.startsWith("R") && parts.length >= 3) {
      const newPath = parts[2] ?? "";
      if (newPath) {
        files.push({ status, path: newPath, oldPath: parts[1] });
      }
    } else {
      const path = parts[1] ?? "";
      if (path) {
        files.push({ status, path });
      }
    }
  }
  return files;
}

export function collectChangedFiles(options: {
  base?: string;
  cwd?: string;
} = {}): ChangedFile[] {
  const base = options.base ?? "HEAD";
  const cwd = options.cwd ?? process.cwd();
  let diffOutput: string;
  try {
    diffOutput = execFileSync(
      "git",
      ["diff", "--name-status", "--find-renames", base],
      { cwd, encoding: "utf8" },
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`无法读取 git diff（base=${base}）：${detail}`, {
      cause: error,
    });
  }

  let untrackedOutput: string;
  try {
    untrackedOutput = execFileSync(
      "git",
      ["ls-files", "--others", "--exclude-standard"],
      { cwd, encoding: "utf8" },
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`无法读取未跟踪文件：${detail}`, { cause: error });
  }

  const untracked = untrackedOutput
    .split(/\r?\n/)
    .filter((line) => line.length > 0)
    .map((path) => ({ status: "U", path }));

  return [...parseNameStatus(diffOutput), ...untracked];
}

export function buildChangeReport(
  files: ChangedFile[],
  base = "HEAD",
): ChangeReport {
  const risks: RiskNote[] = [];
  for (const file of files) {
    const rule = RISK_RULES.find((candidate) =>
      candidate.pattern.test(file.path),
    );
    if (rule) {
      risks.push({ path: file.path, level: rule.level, reason: rule.reason });
    }
  }

  const changedTests = files
    .filter(
      (file) =>
        /(^|\/)tests\/.*\.test\.ts$/.test(file.path) ||
        /\.test\.ts$/.test(file.path),
    )
    .map((file) => file.path);

  const uncovered = files
    .filter(
      (file) => file.path.startsWith("src/") && file.path.endsWith(".ts"),
    )
    .filter((file) => {
      const name = file.path.split("/").pop()?.replace(/\.ts$/, "") ?? "";
      return !changedTests.some((testPath) => testPath.includes(name));
    })
    .map((file) => file.path);

  return {
    base,
    files,
    risks,
    uncovered,
    checklist: [
      "diff 只包含当前任务范围内的变更",
      "每个行为变更都有对应测试，且测试能在失败时暴露问题",
      "已运行 npm run check 并记录结果",
      "已确认 .env、密钥和本地配置未被提交",
      "变更说明中列出风险与未覆盖点",
    ],
  };
}

export function renderChangeReport(report: ChangeReport): string {
  const lines: string[] = [
    "# 变更说明",
    "",
    `- 基准：\`${report.base}\``,
    `- 变更文件数：${report.files.length}`,
  ];

  if (report.files.length === 0) {
    lines.push("", "未检测到相对基准的变更。");
  } else {
    lines.push("", "## 变更文件", "", "| 状态 | 文件 |", "| --- | --- |");
    for (const file of report.files) {
      lines.push(`| ${file.status} | \`${file.path}\` |`);
    }
  }

  lines.push("", "## 风险提示", "");
  if (report.risks.length === 0) {
    lines.push("- 未发现高风险路径。");
  } else {
    for (const risk of report.risks) {
      lines.push(`- **[${risk.level}]** \`${risk.path}\`：${risk.reason}`);
    }
  }

  lines.push("", "## 未覆盖 / 待确认", "");
  if (report.uncovered.length === 0) {
    lines.push("- 未发现未同步测试的源码文件。");
  } else {
    for (const file of report.uncovered) {
      lines.push(
        `- \`${file}\` 有源码变更，但变更集中找不到同名测试文件。`,
      );
    }
  }

  lines.push("", "## 提交前 checklist", "");
  for (const item of report.checklist) {
    lines.push(`- [ ] ${item}`);
  }

  return lines.join("\n");
}
