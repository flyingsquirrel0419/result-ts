# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x.x   | ✅ |

## Reporting a Vulnerability

**Do not report security vulnerabilities through GitHub Issues.**

If you discover a security vulnerability in verdict-ts:

1. **Open a GitHub Security Advisory (preferred):**
   [github.com/flyingsquirrel0419/verdict-ts/security/advisories/new](https://github.com/flyingsquirrel0419/verdict-ts/security/advisories/new)

2. **Include:**
   - Type of vulnerability
   - File paths of affected code
   - Steps to reproduce
   - Potential impact

3. **Response time:** You will receive a response within 48 hours.

4. **Disclosure:** We follow responsible disclosure — fixes are shipped before any public disclosure.

## Security Model

verdict-ts is a **zero-dependency type-level library** with these security properties:

- **Zero runtime dependencies** — no supply chain attack surface, nothing to audit
- **No network access** — pure computation, no HTTP requests or phone-home calls
- **No dynamic code execution** — no `eval`, `Function` constructors, or `new Function()`
- **No file system access** — no `fs`, `child_process`, or native module usage
- **Pure objects only** — no classes, prototypes, or `instanceof` checks that could break under realm boundaries

## Known Security Considerations

| Consideration | Status | Details |
|---------------|--------|---------|
| Prototype pollution | ✅ Safe | No classes or prototype chains used |
| Supply chain | ✅ Safe | Zero runtime dependencies |
| Bundle integrity | ✅ Verified | 491 bytes gzipped — easily auditable |
| `unwrap()` throwing | ⚠️ By design | `unwrap()` throws `TypeError` on Err — this is intentional, use `unwrapOr()` for safe access |
