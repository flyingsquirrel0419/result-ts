# Changelog

## 0.1.0

### Minor Changes

- Initial release of result-ts
  - `ok()`, `err()`, `trySync()`, `tryAsync()` constructors
  - `map()`, `mapErr()`, `flatMap()`, `unwrap()`, `unwrapOr()`, `match()` methods
  - `combine()`, `isOk()`, `isErr()` utilities
  - `Result<T, E>`, `Ok<T>`, `Err<E>`, `AsyncResult<T, E>` types
  - Pure object-based implementation (no classes)
  - Zero dependencies, 486B gzipped
  - ESM + CJS dual entry points
  - TypeScript 5.0+ strict mode support
