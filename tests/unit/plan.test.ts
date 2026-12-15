import { describe, expect, it } from "vitest";
import {
  DEFAULT_REQUIREMENT,
  buildPlan,
  renderPlanText,
} from "../../src/cli/plan";

describe("buildPlan", () => {
  it("returns at least two actionable tasks", () => {
    const plan = buildPlan();
    expect(plan.tasks.length).toBeGreaterThanOrEqual(2);
    expect(plan.requirement).toBe(DEFAULT_REQUIREMENT);
    for (const task of plan.tasks) {
      expect(task.id).toBeTruthy();
      expect(task.title).toBeTruthy();
      expect(task.files.length).toBeGreaterThan(0);
      expect(task.acceptance.length).toBeGreaterThan(0);
    }
  });

  it("uses unique task ids and valid dependencies", () => {
    const plan = buildPlan();
    const ids = plan.tasks.map((task) => task.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const task of plan.tasks) {
      for (const dependency of task.dependsOn) {
        expect(ids).toContain(dependency);
      }
    }
  });

  it("renders tasks, acceptance commands and quality gates", () => {
    const text = renderPlanText(buildPlan());
    expect(text).toContain("T1");
    expect(text).toContain("T2");
    expect(text).toContain("npm run test -- tests/unit/date.test.ts");
    expect(text).toContain("npm run check");
  });
});
