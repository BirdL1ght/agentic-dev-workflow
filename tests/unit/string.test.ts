import { describe, expect, it } from "vitest";
import { normalizeWhitespace, truncate } from "../../src/utils/string";

describe("normalizeWhitespace", () => {
  it("trims edges and collapses internal whitespace", () => {
    expect(normalizeWhitespace("  hello \n\t world  ")).toBe("hello world");
  });

  it("keeps an empty string empty", () => {
    expect(normalizeWhitespace("   ")).toBe("");
  });
});

describe("truncate", () => {
  it("returns the input unchanged when it is short enough", () => {
    expect(truncate("agent", 10)).toBe("agent");
  });

  it("adds the ellipsis while respecting the maximum length", () => {
    expect(truncate("agent workflow", 9)).toBe("agent wo…");
    expect(truncate("agent workflow", 9).length).toBe(9);
  });

  it("returns an empty string for non-positive limits", () => {
    expect(truncate("agent", 0)).toBe("");
    expect(truncate("agent", -1)).toBe("");
  });
});
