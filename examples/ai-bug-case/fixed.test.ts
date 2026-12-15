import { describe, expect, it } from "vitest";
import { formatDate } from "../../src/utils/date";

describe("formatDate（修复后）", () => {
  it("应输出补零后的 YYYY-MM-DD", () => {
    expect(formatDate(new Date(Date.UTC(2025, 0, 2)))).toBe("2025-01-02");
  });

  it("应处理 null", () => {
    expect(formatDate(null)).toBe("--");
  });

  it("应处理 Invalid Date", () => {
    expect(formatDate(new Date("invalid"))).toBe("--");
  });

  it("应处理 undefined", () => {
    expect(formatDate(undefined)).toBe("--");
  });
});
