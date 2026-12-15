import { describe, expect, it } from "vitest";
import {
  buildChangeReport,
  parseNameStatus,
  renderChangeReport,
} from "../../src/cli/report";

describe("parseNameStatus", () => {
  it("parses added and modified files", () => {
    const files = parseNameStatus("A\tsrc/new.ts\nM\tsrc/utils/date.ts\n");
    expect(files).toEqual([
      { status: "A", path: "src/new.ts" },
      { status: "M", path: "src/utils/date.ts" },
    ]);
  });

  it("keeps the old path for renames", () => {
    const files = parseNameStatus("R100\told.ts\tsrc/new.ts\n");
    expect(files).toEqual([
      { status: "R100", path: "src/new.ts", oldPath: "old.ts" },
    ]);
  });
});

describe("buildChangeReport", () => {
  it("flags sensitive paths and pairs changed source with tests", () => {
    const report = buildChangeReport([
      { status: "M", path: "src/utils/date.ts" },
      { status: "A", path: "tests/unit/date.test.ts" },
      { status: "A", path: ".env" },
      { status: "M", path: ".github/workflows/ci.yml" },
    ]);

    expect(report.risks.map((risk) => risk.path)).toContain(".env");
    expect(report.risks.map((risk) => risk.path)).toContain(
      ".github/workflows/ci.yml",
    );
    expect(report.uncovered).toEqual([]);
  });

  it("reports source files that changed without a matching test", () => {
    const report = buildChangeReport([
      { status: "M", path: "src/utils/string.ts" },
    ]);
    expect(report.uncovered).toEqual(["src/utils/string.ts"]);
    expect(report.risks[0]?.level).toBe("中");
  });

  it("renders a Markdown report with risks and checklist", () => {
    const markdown = renderChangeReport(
      buildChangeReport([{ status: "M", path: "src/utils/date.ts" }], "HEAD"),
    );
    expect(markdown).toContain("# 变更说明");
    expect(markdown).toContain("src/utils/date.ts");
    expect(markdown).toContain("风险提示");
    expect(markdown).toContain("未覆盖 / 待确认");
    expect(markdown).toContain("提交前 checklist");
  });
});
