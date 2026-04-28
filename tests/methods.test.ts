import { describe, it, expect } from "vitest";
import { ok, err } from "../src/constructors.js";
import { map, mapErr, flatMap, unwrap, unwrapOr, match } from "../src/methods.js";
import type { Result } from "../src/types.js";

describe("map", () => {
  it("transforms Ok value", () => {
    const result = map(ok(5), (v) => v * 2);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(10);
  });

  it("passes Err through", () => {
    const result = map(err<number, string>("fail"), (v) => v * 2);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("fail");
  });
});

describe("mapErr", () => {
  it("transforms Err", () => {
    const result = mapErr(err<number, string>("fail"), (e) => new Error(e));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.message).toBe("fail");
  });

  it("passes Ok through", () => {
    const result = mapErr(ok(42), (e) => new Error(String(e)));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(42);
  });
});

describe("flatMap", () => {
  it("chains Ok → Ok", () => {
    const result = flatMap(ok(5), (v) => ok(v * 2));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(10);
  });

  it("chains Ok → Err", () => {
    const result = flatMap(ok(5), () => err<number, string>("nope"));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("nope");
  });

  it("passes Err through", () => {
    const result = flatMap(err<number, string>("fail"), (v) => ok(v * 2));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("fail");
  });
});

describe("unwrap", () => {
  it("returns value on Ok", () => {
    expect(unwrap(ok(42))).toBe(42);
  });

  it("throws on Err", () => {
    expect(() => unwrap(err("fail"))).toThrow();
  });
});

describe("unwrapOr", () => {
  it("returns value on Ok", () => {
    expect(unwrapOr(ok(42), 0)).toBe(42);
  });

  it("returns default on Err", () => {
    expect(unwrapOr(err<number, string>("fail"), 0)).toBe(0);
  });
});

describe("match", () => {
  it("calls ok branch for Ok", () => {
    const result = match(ok(42), {
      ok: (v) => `value: ${v}`,
      err: (e) => `error: ${String(e)}`,
    });
    expect(result).toBe("value: 42");
  });

  it("calls err branch for Err", () => {
    const result = match(err<string, number>(404), {
      ok: (v) => `value: ${v}`,
      err: (e) => `error: ${e}`,
    });
    expect(result).toBe("error: 404");
  });
});

describe("chaining", () => {
  it("supports method chaining on Ok", () => {
    const result = ok(5)
      .map((v) => v * 2)
      .flatMap((v) => ok(v + 1))
      .unwrapOr(0);
    expect(result).toBe(11);
  });

  it("supports Ok.flatMap returning Err via method", () => {
    const result = ok(5)
      .flatMap((v) => v > 0 ? ok(v) : err(new Error("negative")));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(5);
  });

  it("supports Ok.flatMap → Err transition via method", () => {
    const result = ok(-1)
      .flatMap((v) => v > 0 ? ok(v) : err(new Error("negative")));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.message).toBe("negative");
  });

  it("supports method chaining on Err", () => {
    const result = err<number, string>("fail")
      .map((v) => v * 2)
      .flatMap((v) => ok(v + 1))
      .unwrapOr(0);
    expect(result).toBe(0);
  });

  it("supports match after chain", () => {
    const result = ok(10)
      .map((v) => v + 5)
      .match({
        ok: (v) => v,
        err: () => -1,
      });
    expect(result).toBe(15);
  });
});

describe("standalone functions work identically to methods", () => {
  it("map standalone matches method", () => {
    const r = ok(3);
    const viaMethod = r.map((v) => v + 1);
    const viaStandalone = map(r, (v) => v + 1);
    expect(unwrap(viaMethod)).toBe(unwrap(viaStandalone));
  });

  it("flatMap standalone matches method", () => {
    const r = ok(3);
    const viaMethod = r.flatMap((v) => ok(v * 2));
    const viaStandalone = flatMap(r, (v) => ok(v * 2));
    expect(unwrap(viaMethod)).toBe(unwrap(viaStandalone));
  });

  it("unwrap standalone matches method", () => {
    const r = ok(7);
    expect(r.unwrap()).toBe(unwrap(r));
  });

  it("unwrapOr standalone matches method", () => {
    const r = ok(7);
    expect(r.unwrapOr(0)).toBe(unwrapOr(r, 0));
  });

  it("match standalone matches method", () => {
    const r = ok(7);
    const cases = { ok: (v: number) => v, err: () => -1 };
    expect(r.match(cases)).toBe(match(r, cases));
  });
});
