export interface PlanTask {
  id: string;
  title: string;
  objective: string;
  files: string[];
  dependsOn: string[];
  acceptance: string[];
}

export interface WorkPlan {
  requirement: string;
  tasks: PlanTask[];
  qualityGates: string[];
  notes: string[];
}

export const DEFAULT_REQUIREMENT =
  "为 formatDate 增加空值/非法日期处理，并补充边界测试";

export function buildPlan(requirement = DEFAULT_REQUIREMENT): WorkPlan {
  return {
    requirement,
    tasks: [
      {
        id: "T1",
        title: "实现 formatDate 的边界处理",
        objective:
          "修改 src/utils/date.ts，保证 null、undefined、Invalid Date 返回占位符，并固定输出 YYYY-MM-DD。",
        files: ["src/utils/date.ts"],
        dependsOn: [],
        acceptance: ["npm run test -- tests/unit/date.test.ts"],
      },
      {
        id: "T2",
        title: "补充边界与回归测试",
        objective:
          "为 formatDate 增加空值、非法日期、补零与跨年用例，确保测试覆盖真实行为。",
        files: ["tests/unit/date.test.ts"],
        dependsOn: [],
        acceptance: [
          "npm run test -- tests/unit/date.test.ts",
          "npm run typecheck",
        ],
      },
    ],
    notes: [
      "T1 与 T2 基于同一函数接口约定，可分别在独立 worktree 中并行处理。",
      "合并前必须运行完整质量门禁，并补充人工评审记录。",
      "本计划为确定性模板输出，不调用 LLM。",
    ],
    qualityGates: [
      "npm run check",
      "人工评审：确认变更范围、测试有效性与未覆盖风险",
    ],
  };
}

export function renderPlanText(plan: WorkPlan): string {
  const lines: string[] = [];
  lines.push(`任务拆解：${plan.requirement}`);
  lines.push("");
  for (const task of plan.tasks) {
    lines.push(`[${task.id}] ${task.title}`);
    lines.push(`  目标：${task.objective}`);
    lines.push(`  涉及文件：${task.files.join("、")}`);
    lines.push(
      `  依赖：${task.dependsOn.length > 0 ? task.dependsOn.join("、") : "无（可并行）"}`,
    );
    lines.push(`  验收命令：${task.acceptance.join("；")}`);
    lines.push("");
  }
  lines.push("说明：");
  for (const note of plan.notes) {
    lines.push(`- ${note}`);
  }
  lines.push("");
  lines.push("质量门禁：");
  for (const gate of plan.qualityGates) {
    lines.push(`- ${gate}`);
  }
  return lines.join("\n");
}
