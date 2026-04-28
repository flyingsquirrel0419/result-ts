# Changelog

All notable changes to this project will be documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — 2026-04-28

### Added

- `ok()`, `err()` constructors for creating Result values
- `trySync()` — wrap synchronous throwable functions into Results
- `tryAsync()` — wrap async functions into `Promise<Result<T, E>>`
- `map()` — transform Ok values, pass Err through
- `mapErr()` — transform Err errors, pass Ok through
- `flatMap()` — chain functions returning Results, flatten nested Results
- `unwrap()` — extract Ok value or throw on Err
- `unwrapOr()` — extract Ok value or return a default
- `match()` — pattern matching with `{ ok, err }` callbacks and full type narrowing
- `combine()` — combine multiple Results; all Ok → Ok of array, any Err → first Err
- `isOk()`, `isErr()` — type guards for discriminated union narrowing
- `Result<T, E>`, `Ok<T>`, `Err<E>`, `AsyncResult<T, E>` type exports
- Method chaining on Result objects (`result.map(fn).flatMap(fn2).unwrapOr(def)`)
- Standalone function exports for tree-shaking (`map(result, fn)`)
- Tuple type preservation in `combine()` for up to 8 elements via overloads
- ESM + CJS dual entry points via `exports` field
- TypeScript strict mode with full type inference
- Zero dependencies — 491 bytes gzipped

### Security

- No classes or prototypes — plain objects only, JSON-serializable
- No network access — pure computation library
- No `eval`, `Function` constructors, or dynamic code execution
- Zero runtime dependencies — no supply chain attack surface
