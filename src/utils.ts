import type { Ok, Err, Result } from "./types.js";
import { ok } from "./constructors.js";

export function combine<T1, T2, E>(results: [Result<T1, E>, Result<T2, E>]): Result<[T1, T2], E>;
export function combine<T1, T2, T3, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>]): Result<[T1, T2, T3], E>;
export function combine<T1, T2, T3, T4, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>, Result<T4, E>]): Result<[T1, T2, T3, T4], E>;
export function combine<T1, T2, T3, T4, T5, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>, Result<T4, E>, Result<T5, E>]): Result<[T1, T2, T3, T4, T5], E>;
export function combine<T1, T2, T3, T4, T5, T6, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>, Result<T4, E>, Result<T5, E>, Result<T6, E>]): Result<[T1, T2, T3, T4, T5, T6], E>;
export function combine<T1, T2, T3, T4, T5, T6, T7, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>, Result<T4, E>, Result<T5, E>, Result<T6, E>, Result<T7, E>]): Result<[T1, T2, T3, T4, T5, T6, T7], E>;
export function combine<T1, T2, T3, T4, T5, T6, T7, T8, E>(results: [Result<T1, E>, Result<T2, E>, Result<T3, E>, Result<T4, E>, Result<T5, E>, Result<T6, E>, Result<T7, E>, Result<T8, E>]): Result<[T1, T2, T3, T4, T5, T6, T7, T8], E>;

/**
 * Combine multiple Results into one. All Ok → Ok of values array,
 * any Err → first Err encountered.
 *
 * @param results - Array of Results to combine
 *
 * @example
 * combine([ok(1), ok("hello")]) // Ok<[1, "hello"]> (tuple preserved)
 * combine([ok(1), err(e), ok(3)]) // Err (first error)
 */
export function combine<T, E>(results: Result<T, E>[]): Result<T[], E> {
  const values: T[] = [];
  for (const result of results) {
    if (!result.ok) return result as Err<E>;
    values.push(result.value);
  }
  return ok(values) as Result<T[], E>;
}

/** Type guard that narrows Result to Ok. */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok;
}

/** Type guard that narrows Result to Err. */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return !result.ok;
}
