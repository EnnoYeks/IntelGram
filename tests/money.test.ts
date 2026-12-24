import { describe, expect, it } from "vitest";
import { formatUgx, formatUgxPrice, parsePositiveUgx } from "@/lib/money";

describe("UGX money helpers", () => {
  it("formats thousands with separators", () => {
    expect(formatUgx(125000)).toBe("125,000");
    expect(formatUgxPrice(25000)).toBe("UGX 25,000");
  });

  it("rejects negative or fractional values", () => {
    expect(() => formatUgx(-1)).toThrow(RangeError);
    expect(() => formatUgx(10.5)).toThrow(RangeError);
  });

  it("parses positive whole UGX strings only", () => {
    expect(parsePositiveUgx("15000")).toBe(15000);
    expect(parsePositiveUgx(" 500 ")).toBe(500);
    expect(parsePositiveUgx("0")).toBeNull();
    expect(parsePositiveUgx("-100")).toBeNull();
    expect(parsePositiveUgx("10.5")).toBeNull();
    expect(parsePositiveUgx("abc")).toBeNull();
  });
});