# Security Specification — Marcelo Arouca Corretor Imobiliário

## 1. Data Invariants
1. **Public Read Boundary (No PII Leak)**: `leads` and `admins` documents contain sensitive PII or access-control metadata and MUST NEVER be readable (`get` or `list`) by unauthenticated visitors or non-admin users.
2. **Draft Isolation**: `properties`, `landingPages`, and `testimonials` with `published == false` MUST NOT be readable by public visitors; only verified administrators can read or list drafts.
3. **LGPD & Lead Integrity**: Public visitors may create a `lead` document ONLY when `lgpdConsent == true`, `status == "Novo"`, `notes == ""`, and timestamps match `request.time`. Visitors cannot modify or delete existing leads.
4. **Admin RBAC Integrity**: Only the exclusive administrator (`admin@x.com` signed in via Firebase `password` provider) may read/list private collections or mutate `siteConfig`, `properties`, `landingPages`, `testimonials`, or `leads`.
5. **No Shadow Fields / Size Bounds**: Every `create` enforces `hasAll` + `hasOnly`, every `update` enforces `affectedKeys().hasOnly(...)` + full entity validation, and every string/list has strict upper bounds to prevent storage exhaustion.
6. **Zero `get()`/`exists()` inside `allow list`**: List rules evaluate solely against `resource.data` and verified token provider/email claims to avoid read amplification.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Lead Scraping**: `LIST /leads` as `null` auth -> `PERMISSION_DENIED`.
2. **Non-Password Provider Admin Spoof**: `GET /leads/lead-1` with `{ email: "admin@x.com", sign_in_provider: "google.com" }` or any other email -> `PERMISSION_DENIED`.
3. **Lead Without LGPD Consent**: `CREATE /leads/l1` with `lgpdConsent: false` -> `PERMISSION_DENIED`.
4. **Lead Status Bypass on Create**: `CREATE /leads/l2` with `status: "Convertido"` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Lead**: `CREATE /leads/l3` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Public Draft Property Leak**: `GET /properties/p1` where `published: false` as anonymous visitor -> `PERMISSION_DENIED`.
7. **Unauthorized Property Creation**: `CREATE /properties/p2` as unauthenticated or non-admin user -> `PERMISSION_DENIED`.
8. **Invalid Document ID Poisoning**: `CREATE /leads/../../../etc` -> `PERMISSION_DENIED` (`isValidId` fails).
9. **Client Timestamp Forgery**: `CREATE /leads/l4` with `createdAt` in the past instead of `request.time` -> `PERMISSION_DENIED`.
10. **Immutable `createdAt` Tampering**: `UPDATE /properties/p1` changing `createdAt` -> `PERMISSION_DENIED`.
11. **Self-Admin Escalation**: `CREATE /admins/attackerUid` as non-admin user -> `PERMISSION_DENIED`.
12. **Unbounded Array Exhaustion**: `CREATE /properties/p3` with 25 gallery URLs -> `PERMISSION_DENIED`.
