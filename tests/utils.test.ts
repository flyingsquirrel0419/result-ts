import { describe, it, expect } from "vitest";
import { ok, err } from "../src/constructors.js";
import { combine, isOk, isErr } from "../src/utils.js";
import type { Result } from "../src/types.js";

describe("combine", () => {
  it("all Ok → Ok<array>", () => {
    const result = combine([ok(1), ok(2), ok(3)]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual([1, 2, 3]);
  });

  it("one Err → first Err", () => {
    const result = combine([ok(1), err("fail"), ok(3)]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("fail");
  });

  it("empty array → Ok<[]>", () => {
    const result = combine<number, string>([]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual([]);
  });

  it("multiple Err → returns first Err", () => {
    const result = combine([err("first"), err("second")]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("first");
  });

  it("mixed types combine correctly", () => {
    const result = combine([ok("a"), ok("b")]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(["a", "b"]);
  });

  it("combine result supports chaining", () => {
    const result = combine([ok(1), ok(2), ok(3)]);
    const mapped = result.map((arr) => arr.reduce((a, b) => a + b, 0));
    expect(mapped.ok).toBe(true);
    if (mapped.ok) expect(mapped.value).toBe(6);
  });

  it("preserves tuple types for 2-element combine", () => {
    const result = combine([ok(1), ok("hello")]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const [num, str] = result.value;
      expect(num).toBe(1);
      expect(str).toBe("hello");
    }
  });
});

describe("isOk", () => {
  it("returns true for Ok and narrows type", () => {
    const result: Result<number, string> = ok(42);
    expect(isOk(result)).toBe(true);
    if (isOk(result)) {
      expect(result.value).toBe(42);
    }
  });

  it("returns false for Err", () => {
    const result: Result<number, string> = err("fail");
    expect(isOk(result)).toBe(false);
  });
});

describe("isErr", () => {
  it("returns true for Err and narrows type", () => {
    const result: Result<number, string> = err("fail");
    expect(isErr(result)).toBe(true);
    if (isErr(result)) {
      expect(result.error).toBe("fail");
    }
  });

  it("returns false for Ok", () => {
    const result: Result<number, string> = ok(42);
    expect(isErr(result)).toBe(false);
  });
});
