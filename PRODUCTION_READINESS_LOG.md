# Production Readiness Change Log

This file records the production-hardening work performed on the Jupiter Classes application. Commands and results are recorded without secrets.

## 2026-11-02 — Baseline audit

1. Inspected all application, configuration, PWA, database migration, and generated database type files.
2. Installed the locked dependencies temporarily and ran the existing checks.
3. Confirmed `tsc --noEmit` failed with four TypeScript errors.
4. Confirmed `next build` exited unsuccessfully during type validation.
5. Confirmed `npm run lint` opened an interactive setup prompt because ESLint was not configured.
6. Ran a production dependency audit: 70 advisories were reported (6 critical, 24 high, 31 moderate, 9 low).
7. Confirmed the application contained no Supabase data queries and used browser memory/demo arrays for core records.
8. Confirmed no application tests or CI workflow existed.
9. Removed all temporary `node_modules`, `.next`, and TypeScript build-info artifacts after the audit; the tracked worktree remained clean.

## 2026-11-02 — Hardening implementation

1. Upgraded the target runtime from unsupported Next.js 14/React 18 to Next.js 16/React 19.
2. Upgraded Supabase SSR/client libraries, Recharts, jsPDF, jsPDF-AutoTable, TypeScript, and type definitions.
3. Removed unused `date-fns` and `zustand` dependencies.
4. Replaced vulnerable, abandoned `xlsx@0.18.5` with `exceljs` as the spreadsheet implementation target.
5. Added deterministic lint, type-check, test, build, aggregate-check, and production-audit scripts.
6. Added ESLint, Vitest, and jsdom quality tooling and pinned the pnpm package-manager version.
7. Added flat ESLint configuration using Next.js Core Web Vitals and TypeScript rules.
8. Added Vitest configuration with the application path alias and browser-like jsdom environment.
9. Added a documented environment template that separates public Supabase configuration from the server-only service-role key.
10. Added a repository `.gitignore` for dependencies, build output, coverage, local secrets, and logs.
11. Added a least-privilege GitHub Actions workflow that installs the lockfile and gates changes on lint, type-check, tests, production build, and high-severity production audit.
12. Removed every hardcoded account and plaintext password from the client application.
13. Replaced local-storage identity trust with Supabase password authentication, server-cookie session support, active-profile validation, and parent-child relationship hydration.
14. Made login and logout asynchronous, removed public demo credentials from the login page, and retained only the non-sensitive language preference in local storage.
15. Removed placeholder Supabase endpoints and keys; missing configuration now produces an explicit failure instead of silently connecting to a fake project.
16. Replaced the deprecated middleware entry point with a Next.js 16 proxy that validates the authenticated user on every protected request.
17. Changed authentication failure behavior from fail-open to fail-closed, returning 503 when authentication is unconfigured and redirecting invalid/inactive sessions to login.
18. Added server-side route authorization: settings and faculty administration require `admin`; analytics requires `admin` or `teacher`.
19. Corrected the authenticated login redirect from the nonexistent `/dashboard` route to `/` and added `no-store` protection to authenticated responses.
20. Replaced the stale database type file with a schema-aligned definition covering every production table, enum, helper function, timetable slot, and atomic fee-payment RPC.
21. Added an idempotent production-hardening migration with enrollment identifiers, many-to-many batch teachers, timetable slots, indexes, and core data-integrity constraints.
22. Removed signup role trust: every new account is now created as least-privileged `parent_student`; elevated roles require trusted administrator provisioning.
23. Protected profile identity/security fields against self-service role escalation and restricted direct profile insertion to administrators.
24. Hardened every SECURITY DEFINER helper with a fixed search path and explicit authenticated-only execution grants.
25. Corrected teacher attendance and marks policies to require both an assigned batch and a valid active student enrollment.
26. Corrected announcement policies to enforce role, batch, and standard targeting and require teacher authorship attribution.
27. Added RLS policies for normalized teacher assignments and timetable slots, then forced RLS across every application table.
28. Made financial payments immutable and added an atomic, row-locked payment RPC that prevents overpayment, generates unique receipts, updates balances, and preserves the audit trail in one transaction.
29. Added server-only authorization helpers and a service-role client that cannot be imported into browser bundles.
30. Added validated server actions for account provisioning, students, batches, enrollment, attendance, tests, marks, fee records, atomic payments, announcements, timetable slots, and institute settings.
31. Added rollback when profile creation fails after an Auth account is provisioned, preventing orphaned accounts.
32. Added reusable accessible production page/form components plus dashboard loading, recoverable error, and not-found boundaries.
33. Replaced the demo dashboard with live RLS-scoped student, batch, attendance, fee, and announcement metrics.
34. Replaced the 1,200-line in-memory student page with live enrollment, archival, parent-scoped listing, and UUID-backed detail pages.
35. Unknown or unauthorized student IDs now return a real not-found response instead of leaking or substituting the first demo student.
36. Replaced in-memory batches with live creation, teacher assignment, student enrollment, capacity, and RLS-scoped batch cards.
37. Replaced local-only faculty creation with server-only Supabase Auth provisioning, verified phone accounts, strong temporary-password requirements, role assignment, and a live administrator directory.
38. Replaced fake attendance and generated heatmaps with a live batch/date register keyed by `(batch, student, date)`, institute-timezone defaults, valid enrollment checks, and parent read-only access.
39. Replaced shared in-memory marks with live tests and score sheets keyed by `(test, student)`, maximum-mark validation, enrollment checks, and RLS-filtered parent results.
40. Replaced fabricated fee/audit state with live fee records, immutable receipts, exact balances, controlled discounts, and the atomic payment RPC.
41. Replaced device-local notices with centralized, attributable, batch/role-targeted announcements and administrator archival.
42. Replaced hardcoded named-child timetable data with normalized, conflict-constrained timetable slots and RLS-scoped live views.
43. Replaced index-based fake analytics with live 60-day attendance rates, normalized test percentages, actual overdue balances, deterministic severity ordering, and direct record review.
44. Replaced the broken demo backup/settings page with persisted institute configuration and the real fee audit trail.
45. Added an administrator-only, no-store ExcelJS backup endpoint that exports every operational table into filtered, frozen worksheets without the vulnerable SheetJS parser.
46. Removed all executable demo datasets from the application; production pages no longer import or fall back to synthetic student, marks, fee, or account records.
47. Removed four Git-tracked raw class spreadsheets from the working tree to prevent student roster data from shipping with the application. Because Git history retains deleted files, the deployment checklist requires history scrubbing before publishing this repository.
48. Added CSP, Permissions Policy, HSTS, COOP, referrer, MIME-sniffing, and frame protections; removed the obsolete X-XSS-Protection header.
49. Restored browser zoom by removing the accessibility-hostile maximum-scale/user-scalable restrictions.
50. Removed inline service-worker registration and replaced the unsafe catch-all HTML fallback with a same-origin static-asset cache and dedicated offline page; authenticated HTML and student data are never cached.
51. Updated role-aware navigation so teachers are not offered administrator-only account/settings routes and replaced layout/login images with optimized Next.js images.
52. Added dialog semantics, accessible names, focus entry/restoration, keyboard trapping, sortable-header buttons, search labels, and keyboard-operable table rows to shared UI components.
53. Extracted phone, attendance, and risk calculations into pure business rules and added unit tests for normalization, thresholds, late/leave treatment, and overdue formatting.
54. Re-ran TypeScript and ESLint after the feature refactor; both completed with zero errors and zero warnings.
55. Reimplemented bulk student import with ExcelJS, a 2 MB/500-row limit, exact schema validation, normalized parent phones, mandatory pre-provisioned parents, duplicate detection, and one atomic insert.
56. Added a protected ExcelJS import-template endpoint; invalid workbooks now fail without silently coercing standards, boards, dates, schools, parents, or enrollment numbers.
57. Replaced browser-only receipt generation with an authorization-checked, no-store server PDF endpoint backed by the immutable payment and current fee/student records.
58. Removed the obsolete client PDF generator and its mismatched report-card payload contract.
59. Production audit dropped from 70 advisories (6 critical/24 high) to three moderate ExcelJS transitive advisories; safe patched transitive versions were pinned for verification.
60. Verified an ExcelJS write/read round trip with the patched transitive graph and confirmed the production dependency audit reports no known vulnerabilities.

## 2026-11-03 — Final production pass

61. Replaced the demo-era README with an operational runbook covering prerequisites, environment separation, ordered migrations, first-admin bootstrap, deployment checks, backup/restore, incident recovery, and Git-history PII removal.
62. Removed the now-unused Recharts runtime dependency and synchronized the pnpm lockfile.
63. Pinned ESLint 9.39.5 because the Next.js 16.4.4 plugin stack does not yet declare ESLint 10 peer compatibility; this removes peer-resolution ambiguity from clean installs.
64. Added safe administrator account enable/disable controls with server-side role checks, self-disable prevention, and last-active-administrator protection.
65. Added rollback for the multi-step batch/teacher-assignment action so an assignment error cannot leave a partially created batch.
66. Added graceful invalid-phone handling to authentication so malformed identifiers return a user-facing error instead of throwing from the client event handler.
67. Corrected historical PDF receipts to calculate the balance immediately after the selected immutable transaction rather than displaying the fee record's current balance after later payments.
68. Derived fee status from authoritative balance and the current institute date at render time, preventing stale stored `upcoming` values from hiding overdue accounts.
69. Removed direct authenticated payment insertion and fee-ledger mutation privileges; the row-locked `record_fee_payment` function is now the only authenticated financial mutation path.
70. Fixed the search path and public execution privileges on the legacy fee/attendance audit trigger functions.
71. Made every new policy in the production-hardening migration explicitly replaceable so migration 002 can be safely re-run.
72. Added a permanent ExcelJS compatibility test that writes and reloads the real student-import column shape under the patched dependency graph.
73. Re-ran ESLint with zero warnings, strict TypeScript with zero errors, and Vitest with two passing files/five passing tests.
74. Rebuilt the optimized Next.js 16 production bundle successfully; all static and dynamic routes, proxy, API exports, imports, and PDF receipt endpoint compiled.
75. Re-ran the production dependency audit after lockfile synchronization; it reports no known vulnerabilities.
76. Fixed inactive-account handling in the Next.js proxy so the server clears the session and renders login instead of redirecting `/login` to itself indefinitely.
77. Excluded the public service-worker registration and offline fallback files from the authenticated proxy matcher, restoring PWA installation and offline-shell behavior without exposing authenticated content.
78. Tightened the CI production-audit failure threshold from high to moderate severity.

## External release gates

The repository-level work is complete, but these environment-dependent checks cannot be truthfully completed without the production accounts and data:

1. Apply both SQL migrations to a dedicated Supabase project and confirm the transaction commits.
2. Exercise RLS with real admin, teacher, and parent test users, including negative cross-parent access tests.
3. Configure hosting secrets/domain, deploy the verified commit, and perform the README smoke-test checklist.
4. Configure and test provider backups/PITR, monitoring, SMS/recovery policy, and operational ownership.
5. Rewrite Git history to remove the deleted student spreadsheets before any remote publication; this destructive repository-wide operation requires explicit approval and coordinated clone/remote replacement.

Further entries are appended as each production-readiness stage is completed and verified.
