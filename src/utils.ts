import type { Ok, Err, Result } from "./types.js";
import { ok } from "./constructors.js";

/**
 * Combine multiple Results into one. All Ok → Ok of values array,
 * any Err → first Err encountered.
 *
 * @param results - Array of Results to combine
 *
 * @example
 * combine([ok(1), ok(2), ok(3)]) // Ok<[1, 2, 3]>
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
