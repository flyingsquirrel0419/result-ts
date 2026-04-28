import type { Ok, Err, Result, AsyncResult } from "./types.js";
import { map, mapErr, flatMap, unwrap, unwrapOr, match } from "./methods.js";

/**
 * Creates a successful Result containing the given value.
 *
 * @param value - The success value to wrap
 * @returns An Ok<T> object with chainable methods
 *
 * @example
 * const result = ok(42);        // Ok<number>
 * const name = ok("Alice");     // Ok<string>
 * const nothing = ok(undefined); // Ok<undefined>
 */
export function ok<T>(value: T): Ok<T> {
  const result: Ok<T> = {
    ok: true,
    value,
    map<U>(fn: (v: T) => U) {
      return map(result, fn);
    },
    mapErr<F>(fn: (e: never) => F) {
      return mapErr(result, fn);
    },
    flatMap<U, F = never>(fn: (v: T) => Result<U, F>): Result<U, F> {
      return fn(value);
    },
    unwrap() {
      return unwrap(result);
    },
    unwrapOr<U>(def: U) {
      return unwrapOr(result, def);
    },
    match<R>(cases: { ok: (v: T) => R; err: (e: never) => R }) {
      return match(result, cases);
    },
  };
  return result;
}

/**
 * Creates a failed Result containing the given error.
 *
 * @param error - The error value to wrap
 * @returns An Err<E> object with chainable methods
 *
 * @example
 * const failure = err(new Error("not found")); // Err<Error>
 * const invalid = err({ field: "email", message: "required" }); // Err<{ field: string; message: string }>
 */
export function err<E = Error>(error: E): Err<E> {
  const result: Err<E> = {
    ok: false,
    error,
    map<U>(fn: (v: never) => U) {
      return map(result, fn);
    },
    mapErr<F>(fn: (e: E) => F) {
      return mapErr(result, fn);
    },
    flatMap<U>(fn: (v: never) => Result<U, E>) {
      return flatMap(result, fn);
    },
    unwrap() {
      return unwrap(result);
    },
    unwrapOr<U>(def: U) {
      return unwrapOr(result, def);
    },
    match<R>(cases: { ok: (v: never) => R; err: (e: E) => R }) {
      return match(result, cases);
    },
  };
  return result;
}

/**
 * Wraps a synchronous function that may throw, returning a Result.
 * Non-Error throws are converted to Error instances.
 *
 * @param fn - A function that may throw
 * @returns Ok<T> if fn succeeds, Err<Error> if it throws
 *
 * @example
 * const parsed = trySync(() => JSON.parse(input));
 * // Ok if valid JSON, Err if syntax error
 */
export function trySync<T>(fn: () => T): Result<T> {
  try {
    return ok(fn());
  } catch (error: unknown) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

/**
 * Wraps an async function that may reject, returning an AsyncResult.
 * Non-Error rejections are converted to Error instances.
 *
 * @param fn - An async function that may reject
 * @returns Promise<Ok<T>> if fn resolves, Promise<Err<Error>> if it rejects
 *
 * @example
 * const response = await tryAsync(() => fetch("https://api.example.com"));
 * // Ok<Response> if request succeeds, Err<Error> if network failure
 */
export async function tryAsync<T>(fn: () => Promise<T>): AsyncResult<T> {
  try {
    return ok(await fn());
  } catch (error: unknown) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}
