/**
 * Ok<T> represents a successful result containing a value.
 *
 * Use `result.ok === true` to narrow to this type.
 */
export interface Ok<T> {
  readonly ok: true;
  readonly value: T;
  map<U>(fn: (value: T) => U): Result<U, never>;
  mapErr<F>(fn: (error: never) => F): Result<T, F>;
  flatMap<U, F = never>(fn: (value: T) => Result<U, F>): Result<U, F>;
  unwrap(): T;
  unwrapOr<U>(defaultValue: U): T | U;
  match<R>(cases: { ok: (value: T) => R; err: (error: never) => R }): R;
}

/**
 * Err<E> represents a failed result containing an error.
 */
export interface Err<E> {
  readonly ok: false;
  readonly error: E;
  map<U>(fn: (value: never) => U): Result<U, E>;
  mapErr<F>(fn: (error: E) => F): Result<never, F>;
  flatMap<U>(fn: (value: never) => Result<U, E>): Result<U, E>;
  unwrap(): never;
  unwrapOr<U>(defaultValue: U): U;
  match<R>(cases: { ok: (value: never) => R; err: (error: E) => R }): R;
}

/**
 * Result<T, E> is a discriminated union of Ok<T> and Err<E>.
 * Default error type is the built-in Error constructor.
 */
export type Result<T, E = Error> = Ok<T> | Err<E>;

/**
 * AsyncResult<T, E> is a Promise wrapping a Result.
 */
export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;
