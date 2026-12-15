import { describe, expect, it } from "vitest";
import { formatDate } from "../../src/utils/date";

describe("formatDate", () => {
  it("formats a valid date as YYYY-MM-DD in UTC", () => {
    expect(formatDate(new Date(Date.UTC(2025, 0, 2)))).toBe("2025-01-02");
  });

  it("pads month and day with leading zeros", () => {
    expect(formatDate(new Date(Date.UTC(2025, 10, 3)))).toBe("2025-11-03");
  });

  it("handles a leap day", () => {
    expect(formatDate(new Date(Date.UTC(2024, 1, 29)))).toBe("2024-02-29");
  });

  it("uses the UTC date near a year boundary", () => {
    expect(formatDate(new Date(Date.UTC(2024, 11, 31, 23, 59, 59)))).toBe(
      "2024-12-31",
    );
  });

  it("returns -- for null, undefined and invalid dates", () => {
    expect(formatDate(null)).toBe("--");
    expect(formatDate(undefined)).toBe("--");
    expect(formatDate(new Date("invalid"))).toBe("--");
  });
});
