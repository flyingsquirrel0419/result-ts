# Contributing to verdict-ts

Thank you for your interest in contributing!

## Getting Started

1. Fork the repo
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/verdict-ts`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes (see Development Setup below)
5. Push and open a Pull Request

## Development Setup

```bash
npm install           # Install dependencies
npm test              # Run tests
npm run typecheck     # Type check without emit
npm run build         # Build ESM + CJS + declarations
```

**Requirements:** Node.js 18+

## Code Style

- **Types:** Strict TypeScript — no `as any`, no `@ts-ignore`, no `@ts-expect-error`
- **Imports:** Use `.js` extensions in import paths (ESM requirement)
- **Objects only:** No classes or prototypes — pure plain objects
- **No dependencies:** Runtime dependencies are forbidden. Dev dependencies only.

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat: add fromPromise() constructor`
- `fix: flatMap type inference for nested unions`
- `docs: update README with async examples`
- `test: add edge case tests for combine()`
- `chore: update dependencies`

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR
- Include tests for new features
- Update JSDoc and README if API changes
- Ensure all checks pass: `npm run typecheck && npm test && npm run build`
- Keep bundle size under 600B gzipped — run `npm run build` and check

## Adding a New Function

verdict-ts has two layers: standalone functions and bound methods on Result objects.

1. Add the standalone function to `src/methods.ts` or `src/utils.ts`
2. Add the method signature to `Ok<T>` and `Err<E>` interfaces in `src/types.ts`
3. Bind the method in `ok()` and `err()` constructors in `src/constructors.ts`
4. Re-export from `src/index.ts`
5. Add tests in `tests/`
6. Add JSDoc with `@param`, `@returns`, `@example`

## Reporting Issues

- **Bug reports:** Include TypeScript version, code that reproduces the issue, and expected vs actual behavior
- **Feature requests:** Describe the use case, not just the solution

## Code of Conduct

Be kind and respectful. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
