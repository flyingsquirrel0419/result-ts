import type { Err, Result } from "./types.js";
import { ok, err } from "./constructors.js";

function unreachable(result: Err<unknown>): never {
  throw new TypeError(
    `Called unwrap on an Err: ${String(result.error)}`,
  );
}

/**
 * Transform the success value inside a Result. Err passes through unchanged.
 *
 * @param result - The Result to transform
 * @param fn - Function applied to the Ok value
 *
 * @example
 * map(ok(5), n => n * 2)   // Ok<10>
 * map(err(e), n => n * 2)  // Err (unchanged)
 */
export function map<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.ok
    ? ok(fn(result.value)) as Result<U, E>
    : result as unknown as Result<U, E>;
}

/**
 * Transform the error inside a Result. Ok passes through unchanged.
 *
 * @param result - The Result to transform
 * @param fn - Function applied to the Err value
 *
 * @example
 * mapErr(err(new Error("x")), e => e.message) // Err<"x">
 * mapErr(ok(5), e => e.message)               // Ok<5> (unchanged)
 */
export function mapErr<T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> {
  return result.ok
    ? result as unknown as Result<T, F>
    : err(fn(result.error)) as Result<T, F>;
}

/**
 * Chain a function that returns a Result, flattening nested Results.
 * Err passes through unchanged.
 *
 * @param result - The Result to chain from
 * @param fn - Function that returns a new Result
 *
 * @example
 * flatMap(ok("hello"), s => ok(s.length))  // Ok<5>
 * flatMap(err(e), s => ok(s.length))       // Err (unchanged)
 */
export function flatMap<T, U, E, F = E>(result: Result<T, E>, fn: (value: T) => Result<U, F>): Result<U, E | F> {
  return result.ok ? fn(result.value) : result as unknown as Result<U, E | F>;
}

/**
 * Return the inner value, or throw a TypeError if Err.
 *
 * @param result - The Result to unwrap
 * @throws {TypeError} if the Result is Err
 *
 * @example
 * unwrap(ok(42))  // 42
 * unwrap(err(e))  // throws TypeError
 */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) return result.value;
  unreachable(result);
}

/**
 * Return the inner value, or a default if Err.
 *
 * @param result - The Result to unwrap
 * @param defaultValue - Fallback value returned on Err
 *
 * @example
 * unwrapOr(ok(42), 0)    // 42
 * unwrapOr(err(e), 0)    // 0
 */
export function unwrapOr<T, U, E>(result: Result<T, E>, defaultValue: U): T | U {
  return result.ok ? result.value : defaultValue;
}

/**
 * Pattern match on a Result, handling both Ok and Err branches
 * with full type narrowing in each callback.
 *
 * @param result - The Result to match on
 * @param cases - Object with ok and err callbacks
 *
 * @example
 * match(ok(42), {
 *   ok: (value) => `Got ${value}`,
 *   err: (error) => `Failed: ${error.message}`,
 * })
 */
export function match<T, E, R>(
  result: Result<T, E>,
  cases: { ok: (value: T) => R; err: (error: E) => R },
): R {
  return result.ok ? cases.ok(result.value) : cases.err(result.error);
}
