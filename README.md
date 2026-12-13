# Jupiter Classes

Production-oriented institute management system for Jupiter Classes, Padra. It uses Next.js 16, React 19, TypeScript, Supabase Auth/Postgres/RLS, ExcelJS, and jsPDF.

The app manages accounts, students, batches, attendance, tests, marks, fees, receipts, notices, timetable slots, institute settings, backups, and parent-scoped views. It contains no demo accounts or fallback student data.

## Client-owned production release

The initial release is the staff and parent portal. Start with a fresh production database and empty student and fee records. The migrations create the schema and default institute settings.

Create the production services under the institute's accounts. The institute should own the private source repository, hosting team, Supabase organization, domain registration and DNS, and any messaging provider used for account recovery. Use the institute's billing and recovery contacts and give the freelancer temporary collaborator access during delivery.

1. Extract the source package into the root of a new, empty private GitHub repository owned by the institute. Include `.github` and `.env.example` when uploading. The previous repository's Git history contains student spreadsheets, so start the new repository with the packaged source as its first commit.
2. Create a dedicated production Supabase project in the institute's organization. Apply the SQL migrations in order and provision the institute's first administrator as described below. The local database and local administrator are for development.
3. Import the new private GitHub repository into the institute's Vercel team. Select the Next.js preset, the repository root, and Node.js 22. Set the four variables from `.env.example` in the Production environment. Use the production Supabase project values and the institute's final HTTPS URL. Use a separate database for any preview environment.
4. Attach the institute's chosen domain to Vercel, add the requested DNS records in the institute's DNS account, and set the matching site URL in Supabase Auth. Redeploy after changing production environment variables.
5. In **Institute settings**, save the approved institute name, address, phone, email, and academic year. In **Accounts and faculty**, provision the approved staff and parent accounts. The institute can add student and fee records from the portal after handoff.
6. Have the institute sign off on the production URL, administrator access, staff and parent permissions, and the empty opening records. Verify a test receipt in staging and restore a managed database backup to a separate project. Confirm that an institute owner can deploy, administer accounts, recover the domain and database, and manage billing before removing freelancer access and rotating credentials the freelancer could access.

Record the production URL, repository, provider project names, billing contacts, and backup and recovery owners in the institute's internal handoff records. Store passwords and private keys in the institute's credential manager or the provider dashboards.

## Requirements

- Node.js 22 LTS
- pnpm 10.20.0 (Corepack recommended)
- A Supabase project
- A production host with HTTPS, such as Vercel

## Local setup

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Fill `.env.local` with the real project URL, publishable/anon key, service-role key, and canonical app URL. The service-role key is server-only: never expose it through a `NEXT_PUBLIC_` variable, client code, logs, or screenshots.

## Database setup

Apply the migrations in order through the Supabase CLI or SQL editor:

1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_production_hardening.sql`
3. `supabase/migrations/003_data_api_grants.sql`
4. `supabase/migrations/004_teacher_parent_access.sql`
5. `supabase/migrations/005_allow_unlinked_students.sql`

Wait for all migrations to complete before exposing the portal. Migration 002 removes client-controlled role assignment, tightens row-level security, adds normalized teacher/timetable tables, protects profile security fields, forces RLS, and installs the atomic fee-payment function. Migration 003 explicitly grants the Data API permissions used by the portal so fresh projects can use opt-in table exposure.

Migration 004 limits teacher access to assigned batches and pending balances. Existing teacher balance access is enabled by the migration and can be switched off in **Institute settings**. Assign each faculty member to their batches in **Batches**. Share only the accounts each person needs.

### Import the local batch rosters

On the Linux machine running the native Supabase stack, restart the existing database and the portal from the project directory:

```bash
env SUPABASE_EXPERIMENTAL_STACK_ENABLED=1 SUPABASE_TELEMETRY_DISABLED=1 npx --yes supabase@3.6.0 stack start --runtime native --preparation on-demand
./node_modules/.bin/next dev --webpack --hostname 127.0.0.1
```

With the local Supabase stack running and all migrations applied, preview and import the institute's workbooks from the private `Batches/` directory:

```bash
node scripts/import-local-batches.mjs
node scripts/import-local-batches.mjs --apply
```

The import uses `psql` to connect to the local Supabase database at `127.0.0.1:54322`. Set `JUPITER_LOCAL_PSQL` to the client executable if it is outside your PATH. The import uses workbook serial numbers to assign enrollment IDs for the 2026–27 roster. It skips blank names, keeps the first usable contact number, and leaves parent accounts unlinked. Newly created batches use the database's GSEB default because the sheets have no board column.

## Teacher and parent access

| Area | Teacher | Parent or student account | Administrator |
| --- | --- | --- | --- |
| Marks and attendance | Publish marks and update attendance for assigned batches | Read published marks and attendance for linked children | Manage all batches |
| Schedule and timetable | Edit assigned batch notes and create or edit own class times | View class times and notes for linked children | Manage the institute timetable |
| Fees | View pending balances for assigned students when enabled by the institute | View linked children's balances, recorded payments, and PDF receipts | Manage fee records and record payments |
| Analytics | Review attendance, published marks, and follow-up for assigned students | View academic progress for linked children | Review all students |
| Accounts and settings | Use own account | Use own account | Provision accounts, manage teacher assignments, update settings, and export records |

## Google Play release

Use one Android app. The existing PWA supplies the screens and the authenticated account determines the role. Package it as a Trusted Web Activity after the institute's HTTPS portal is live.

For a first release, have the institute confirm its legal name, address, website, and D-U-N-S number. An institute representative creates the organization account, accepts Google's terms, and pays the one-time US$25 registration fee. They can then invite a developer to help with the app. [Google account setup](https://support.google.com/googleplay/android-developer/answer/6112435) and [organization verification details](https://support.google.com/googleplay/android-developer/answer/13628312).

1. Use the institute's Play Console organization, its permanent Android application ID, and its portal's public HTTPS origin. Run Bubblewrap `init --manifest https://YOUR_CLIENT_DOMAIN.example/manifest.json` from an Android project directory. Choose a Bubblewrap release that targets API 36 or higher and verify the Gradle `targetSdkVersion`.
2. Store the Android project in the institute's private repository. Use the institute's upload key and Play App Signing to build and distribute the signed Android App Bundle. Keep the signing keys and passwords in the institute's credential manager.
3. Set `ANDROID_PACKAGE_NAME` and `ANDROID_APP_CERT_SHA256` on the HTTPS host. Use the **app signing** certificate fingerprint from Play Console, and verify that `/.well-known/assetlinks.json` serves the matching JSON without authentication or redirects.
4. Test the bundle on Android in Play Console's internal track with institute-approved accounts. Verify both roles and check reconnection, file downloads, the back button, and sign-out. Prepare the institute's public privacy policy, Data safety declaration, target audience information, and Play review access using purpose-created accounts with synthetic records. Submit after the institute approves the store listing.

References [Trusted Web Activity setup](https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2), [Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878), and [internal testing](https://support.google.com/googleplay/android-developer/answer/9845334).

### Bootstrap the first administrator

Public sign-up intentionally creates only the least-privileged parent role. To bootstrap once:

1. In Supabase Authentication, create a phone/password user and mark the phone confirmed.
2. Confirm that the signup trigger created the matching `public.profiles` row.
3. In the Supabase SQL editor, promote that exact known UUID:

```sql
update public.profiles
set role = 'admin', is_active = true
where id = 'THE-EXACT-AUTH-USER-UUID';
```

4. Log in as that administrator and provision all other accounts from **Accounts and faculty**.
5. Deliver temporary passwords over a separate secure channel and rotate them operationally. If an account is compromised, disable it immediately from the directory and reset its Auth password in the Supabase dashboard.

## Quality gate

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit:prod
```

`pnpm check` runs lint, type-check, tests, and the production build. GitHub Actions runs the same checks for pushes to `main` and pull requests.

## Production deployment checklist

- Use a dedicated production Supabase project; do not reuse development data.
- Apply and review all migrations, then verify RLS using separate admin, teacher, and parent test accounts.
- Configure all four environment variables in the host. Keep preview and production secrets separate.
- Set the canonical `NEXT_PUBLIC_APP_URL` to the final HTTPS origin without a trailing slash.
- Run the complete quality gate against the exact commit being deployed.
- Confirm phone/password Auth is enabled. Configure an SMS provider if OTP or automated recovery will be offered.
- Bootstrap one administrator, create test accounts, and verify route authorization and parent data isolation.
- Create one test payment in staging, download its PDF receipt, and reconcile the amount and post-transaction balance.
- Test Excel template download, a valid import, an invalid import, and an administrator records export in staging.
- Configure Supabase automated backups/PITR appropriate to the institute's recovery needs and test a restore in a non-production project.
- Add uptime/error monitoring and alerts at the hosting layer; never include student records or service keys in telemetry.
- Configure a custom domain, verify HTTPS/HSTS, and smoke-test install/offline behavior. Authenticated pages are deliberately not available offline.
- Establish named owners for account provisioning, fee corrections, backup checks, incident response, and data-retention requests.
- Start the client repository from the clean source package. Review access to any previous remote containing the old student spreadsheets with the institute.

## Operational notes

- Payments are append-only. The `record_fee_payment` database function locks the fee row, prevents overpayment, assigns a unique receipt, and updates the balance atomically.
- Account and record access is enforced both in server routes/actions and PostgreSQL RLS. The service-role client exists only for administrator account provisioning/status changes.
- Excel imports accept `.xlsx` files only, maximum 2 MB and 500 students, and require parent accounts to exist first.
- The Excel export contains selected operational records and is subject to the Data API row limit. Use Supabase managed database backups and a tested recovery procedure for disaster recovery. Keep downloaded records restricted to authorized institute staff and follow the institute's retention policy.
- The service worker caches only static public assets. It never caches authenticated HTML, API responses, or student data.
- The interface derives overdue status from the current institute date; stored payment balances remain authoritative.

## Recovery and rollback

- Application rollback: redeploy the last known-good commit. Never roll back by deleting production records.
- Database rollback: restore to a separate project first, validate integrity, then follow the approved recovery process. Migration 002 contains security and financial controls and should not be casually reversed.
- Lost administrator access: recover the Auth user in the Supabase dashboard and promote only a verified UUID through the SQL editor.
- Suspected key exposure: rotate the Supabase service-role secret immediately, update host secrets, redeploy, and review Auth/database logs.

## Change record

The complete audit findings, implementation sequence, removals, and verification results are recorded in [`PRODUCTION_READINESS_LOG.md`](./PRODUCTION_READINESS_LOG.md).

No zero-cost or absolute-security guarantee is made. Hosting, database, backups, SMS, monitoring, domain, and compliance costs depend on usage and provider plans.
