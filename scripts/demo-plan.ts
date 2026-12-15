import { buildPlan, renderPlanText } from "../src/cli/plan";

const plan = buildPlan();
console.log("== Agent plan（确定性演示，不调用 LLM）==");
console.log(renderPlanText(plan));
console.log(
  "\n下一步：按任务使用 git worktree 隔离执行，合并后运行 npm run check。",
);
