# Plan: result-ts

> Created by Squirrel 🐿️ on 2026-04-28

---

## 🎯 Goal

TypeScript 생태계에서 `try/catch` 없이 에러를 값으로 다루는 `Result<T, E>` 패턴을 제공하는 zero-dependency npm 패키지.

Rust의 `Result` 타입에서 영감을 받아, 함수의 성공/실패를 타입 시스템 안에 명시적으로 담는다. API SDK·서버 프레임워크·CLI 툴이 내부 에러 반환 컨벤션으로 채택할 수 있도록 번들 사이즈 < 600B, 순수 객체 기반 구현을 목표로 한다.

**성공 기준:** 다른 패키지의 `dependencies`에 기재되는 것. 그러려면 zero-dep, 완벽한 타입 추론, 런타임 무관(Node / Bun / Deno / Edge) 세 조건을 모두 충족해야 한다.

---

## 👤 Users & Use Cases

- **Primary user:** TypeScript로 SDK·API 클라이언트·서버를 만드는 라이브러리 개발자
- **Core use case:** 함수 반환 타입으로 `Result<T, E>`를 사용해 에러를 타입 시스템에 노출시키고, 호출자가 처리를 강제받도록 만들기
- **Secondary use cases:**
  - 앱 레이어에서 `try/catch` 중첩을 없애고 체이닝으로 대체
  - `combine()`으로 여러 유효성 검사 결과를 한 번에 처리
  - `tryAsync()`로 서드파티 Promise를 안전하게 래핑

---

## 🏗️ Architecture

**Stack:** TypeScript 5.x, Vitest, tsup, Changesets, GitHub Actions

**Why this stack:**
- `tsup` — ESM / CJS / `.d.ts` 동시 빌드, 설정 거의 없음
- `Vitest` — 속도 빠르고 TypeScript 네이티브, Jest 호환 API
- `Changesets` — 버전 관리 + CHANGELOG 자동화, npm publish 워크플로우 표준
- `GitHub Actions` — CI/CD, npm 퍼블리시 자동화

**Key design decisions:**

- **클래스 없이 순수 객체** — `{ ok: true, value }` / `{ ok: false, error }` 평범한 객체. `instanceof` 의존 없음, JSON 직렬화 가능, structuredClone 가능
- **메서드는 객체에 바인딩하지 않고 래퍼 함수** — 트리쉐이킹 극대화. 사용하지 않는 `.map()` 등은 번들에 포함되지 않음
- **제네릭 기본값 `E = Error`** — 에러 타입을 명시하지 않으면 `Error`로 추론. 타입 좁히기 필요 없는 경우 DX 향상
- **`Result` 타입은 단순 유니온** — `Ok<T> | Err<E>`. 타입스크립트의 내로잉이 자연스럽게 작동

**패키지 구조:**

```
result-ts/
├── src/
│   ├── types.ts        # Ok, Err, Result 타입 정의
│   ├── constructors.ts # ok(), err(), trySync(), tryAsync()
│   ├── methods.ts      # map, mapErr, flatMap, unwrap, unwrapOr, match
│   ├── utils.ts        # combine(), isOk(), isErr()
│   └── index.ts        # 전체 re-export
├── tests/
│   ├── constructors.test.ts
│   ├── methods.test.ts
│   └── utils.test.ts
├── tsup.config.ts
├── vitest.config.ts
├── tsconfig.json
├── .changeset/
├── .github/workflows/
│   ├── ci.yml
│   └── release.yml
├── README.md
├── CHANGELOG.md
└── package.json
```

---

## 📋 Task Breakdown

### Layer 1 — 프로젝트 셋업

- [ ] 🟢 `package.json` 초기화 — `name: "result-ts"`, `exports` 필드로 ESM/CJS 이중 진입점 설정 — Done when: `npm pack`으로 확인 시 올바른 파일만 포함
- [ ] 🟢 `tsconfig.json` 설정 — `strict: true`, `exactOptionalPropertyTypes: true`, target ESNext — Done when: `tsc --noEmit` 통과
- [ ] 🟢 `tsup.config.ts` 설정 — ESM + CJS 동시 빌드, `.d.ts` 생성, minify — Done when: `dist/` 에 `.js`, `.cjs`, `.d.ts` 세 파일 생성
- [ ] 🟢 `vitest.config.ts` 설정 — Done when: `vitest run` 실행 가능
- [ ] 🟢 `.github/workflows/ci.yml` — push/PR 시 타입 체크 + 테스트 자동 실행
- [ ] 🟢 `.github/workflows/release.yml` — Changesets 기반 npm 자동 퍼블리시

### Layer 2 — 코어 타입 & 생성자

- [ ] 🟡 `types.ts` — `Ok<T>`, `Err<E>`, `Result<T, E>` 타입 정의 — Done when: 제네릭 기본값·내로잉 모두 올바르게 동작
- [ ] 🟡 `constructors.ts` — `ok()`, `err()` 생성 함수 — Done when: 반환 타입이 `Ok<T>` / `Err<E>`로 정확히 추론됨
- [ ] 🟡 `constructors.ts` — `trySync(fn)` — Done when: throw 시 `Err<Error>`, 정상 시 `Ok<T>` 반환
- [ ] 🔴 `constructors.ts` — `tryAsync(fn)` — Done when: rejected Promise → `Err`, resolved → `Ok`, 반환 타입 `Promise<Result<T>>`

### Layer 3 — 메서드 & 유틸리티

- [ ] 🟡 `methods.ts` — `.map(fn)` — Ok일 때만 변환, Err는 통과 — Done when: 반환 타입이 `Result<U, E>` 로 추론됨
- [ ] 🟡 `methods.ts` — `.mapErr(fn)` — Err일 때만 변환 — Done when: `Result<T, F>` 추론
- [ ] 🔴 `methods.ts` — `.flatMap(fn)` — Ok → Result 반환 함수, 중첩 Result 평탄화 — Done when: `Result<U, E>` 추론, 중첩 없음
- [ ] 🟡 `methods.ts` — `.unwrap()` — Ok면 값 반환, Err면 throw
- [ ] 🟡 `methods.ts` — `.unwrapOr(defaultValue)` — Err면 기본값 반환, 타입 `T | U`
- [ ] 🟡 `methods.ts` — `.match({ ok, err })` — 패턴 매칭, ok/err 브랜치 내에서 타입 자동 내로잉 — Done when: ok 브랜치에서 `value` 타입이 `T`로 추론됨
- [ ] 🟡 `utils.ts` — `combine(results)` — 배열의 모든 항목이 Ok면 `Ok<T[]>`, 하나라도 Err면 첫 번째 Err 반환 — Done when: 튜플 타입 추론
- [ ] 🟢 `utils.ts` — `isOk(r)`, `isErr(r)` 타입 가드 — Done when: if 블록 안에서 타입 내로잉 동작

### Layer 4 — 테스트

- [ ] 🟡 `constructors.test.ts` — `ok()`, `err()`, `trySync()`, `tryAsync()` 각 happy path + 에러 케이스
- [ ] 🟡 `methods.test.ts` — 모든 메서드 체이닝 시나리오, 타입 추론 검증 포함
- [ ] 🟡 `utils.test.ts` — `combine()` 경계값 (빈 배열, 모두 Err, 혼합)
- [ ] 🟢 타입 레벨 테스트 — `expectTypeOf` 로 제네릭 추론 검증
- [ ] 🟢 번들 사이즈 체크 — `size-limit` 또는 `bundlesize` CI 통합, 600B 초과 시 실패

### Layer 5 — 문서화

- [ ] 🟡 `README.md` — 설치, 빠른 시작, 전체 API 레퍼런스, 실제 사용 사례 (SDK 예제)
- [ ] 🟢 JSDoc — 모든 export 함수에 `@param`, `@returns`, `@example` 추가
- [ ] 🟢 `CHANGELOG.md` — Changesets로 초기 항목 생성

---

## ⚠️ Risks & Unknowns

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| `.flatMap()`의 중첩 Result 타입 추론 실패 | 🟡 Medium | 🔴 High | TypeScript playground에서 먼저 타입 검증, `expectTypeOf` 테스트 추가 |
| 메서드를 순수 함수로 분리 시 체이닝 DX 저하 | 🟡 Medium | 🟡 Medium | 팩토리 패턴으로 Result 객체에 메서드 바인딩하되, 개별 함수로도 export |
| 번들 사이즈 600B 초과 | 🟢 Low | 🟡 Medium | `tsup` minify + 불필요한 헬퍼 제거, CI에서 사이즈 게이트 설정 |
| `neverthrow`·`true-myth` 대비 차별화 약화 | 🟡 Medium | 🟡 Medium | 순수 객체 직렬화 가능성, 번들 사이즈, zero-dep을 README에 명확히 표기 |
| `combine()` 튜플 타입 추론 한계 (TS < 5.0) | 🟡 Medium | 🔴 High | `peerEngines.typescript >= 5.0` 명시, 오버로드로 최대 N개 튜플 처리 |

---

## 🚧 Constraints

- zero dependency — `package.json`의 `dependencies` 필드는 반드시 비어 있어야 함
- Node 18+, Bun 1+, Deno 1.38+, Cloudflare Workers (Edge Runtime) 전부 지원
- TypeScript 5.0+ 지원 (strict mode 기준)
- 번들 사이즈 목표: minified + gzipped < 600B
- ESM + CJS 이중 진입점 필수 (`exports` 필드 사용)
- 클래스·프로토타입 사용 금지 — 순수 객체만

---

## 📌 Open Questions

- [ ] `.unwrap()` 실패 시 던지는 에러 타입을 커스텀 `ResultError`로 만들 것인가, 아니면 일반 `Error`로 할 것인가?
- [ ] `combine()`에서 첫 번째 Err만 반환할 것인가, 모든 Err를 수집해 배열로 반환하는 `combineAll()` 도 제공할 것인가?
- [ ] `AsyncResult<T, E>` 타입 별칭 (`Promise<Result<T, E>>`) 을 exports에 포함할 것인가?
- [ ] 패키지 이름 `result-ts`가 npm에서 사용 가능한지 확인 필요

---

## 📝 Progress Log

| Phase | Status | Notes |
|-------|--------|-------|
| 1 Discover | ✅ | 아이디어 확정, 경쟁 분석 완료 |
| 2 Plan | ✅ | Plan.md 작성 완료 |
| 3 Build | ⏳ | |
| 4 Test | ⏳ | |
| 5 Bug Hunt | ⏳ | |
| 6 Polish | ⏳ | |
| 7 Document | ⏳ | |
| 8 Ship | ⏳ | |
