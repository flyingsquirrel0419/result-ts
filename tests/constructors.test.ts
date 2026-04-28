import { describe, it, expect } from "vitest";
import { ok, err, trySync, tryAsync } from "../src/constructors.js";

describe("ok()", () => {
  it("returns Ok with correct value and ok=true", () => {
    const result = ok(42);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(42);
  });

  it("handles ok(undefined)", () => {
    const result = ok(undefined);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(undefined);
  });

  it("handles ok(null)", () => {
    const result = ok(null);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(null);
  });

  it("handles ok(0)", () => {
    const result = ok(0);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);
  });

  it('handles ok("")', () => {
    const result = ok("");
    expect(result.ok).toBe(true);
    expect(result.value).toBe("");
  });

  it("handles ok with object value", () => {
    const result = ok({ name: "test" });
    expect(result.ok).toBe(true);
    expect(result.value).toEqual({ name: "test" });
  });
});

describe("err()", () => {
  it("returns Err with correct error and ok=false", () => {
    const error = new Error("fail");
    const result = err(error);
    expect(result.ok).toBe(false);
    expect(result.error).toBe(error);
  });

  it("accepts string error", () => {
    const result = err("something went wrong");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("something went wrong");
  });

  it("accepts number error", () => {
    const result = err(404);
    expect(result.ok).toBe(false);
    expect(result.error).toBe(404);
  });
});

describe("trySync()", () => {
  it("wraps successful call → Ok", () => {
    const result = trySync(() => 42);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(42);
  });

  it("wraps thrown Error → Err", () => {
    const result = trySync(() => {
      throw new Error("boom");
    });
    expect(result.ok).toBe(false);
    expect(result.error.message).toBe("boom");
  });

  it("wraps thrown non-Error → Err with Error wrapper", () => {
    const result = trySync(() => {
      throw "string error";
    });
    expect(result.ok).toBe(false);
    expect(result.error.message).toBe("string error");
  });
});

describe("tryAsync()", () => {
  it("wraps resolved promise → Ok", async () => {
    const result = await tryAsync(() => Promise.resolve(42));
    expect(result.ok).toBe(true);
    expect(result.value).toBe(42);
  });

  it("wraps rejected promise → Err", async () => {
    const result = await tryAsync(() => Promise.reject(new Error("async fail")));
    expect(result.ok).toBe(false);
    expect(result.error.message).toBe("async fail");
  });

  it("wraps rejected non-Error → Err with Error wrapper", async () => {
    const result = await tryAsync(() => Promise.reject("async string error"));
    expect(result.ok).toBe(false);
    expect(result.error.message).toBe("async string error");
  });
});
