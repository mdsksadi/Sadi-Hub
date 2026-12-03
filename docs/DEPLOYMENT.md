# Deployment guide

This guide covers the complete Phase 0–8 stack: Next.js 16 on Cloudflare Workers via `@opennextjs/cloudflare`, Supabase Auth/Postgres/Storage, dynamic rendering with no paid cache resources, CSV/PDF exports, backups and scheduled publishing.

## 1. Supabase project

1. Create a new Supabase project.
2. In **Authentication → Providers**, keep email enabled.
3. In **Authentication → Settings**:
   - Enable public signups if guest writers should register themselves.
   - Set minimum password length to 12 and require mixed case plus digits.
   - Set the site URL to the deployed origin and add the deployed origin plus `/blog/login?reason=confirmed` to the redirect allow-list.
   - Enable email confirmation (recommended) so a writer must confirm the address before signing in.
   - Enable TOTP MFA.
4. Apply migrations:

   ```bash
   npx supabase link --project-ref <project-ref>
   npm run db:push
   ```

   Alternatively paste each migration into the SQL editor in filename order: foundation, portfolio, blog, finance, lending, donations, property/documents, reporting, then writer accounts. Do **not** run `supabase/seed.sql` in production.

5. Create the single owner Auth user and profile as shown in [`docs/DATABASE.md`](DATABASE.md#provisioning-a-hosted-owner). Donation categories are seeded by the profile trigger. Before recording a transaction in a currency other than the reporting currency, add an `exchange_rates` snapshot from `/admin/finance/rates` (or SQL) covering its business date; mutations fail closed rather than summing mixed currencies.
6. Sign in at `/admin/login`; the first sign-in redirects to `/mfa/setup` to enroll a TOTP factor. Afterwards the proxy denies all `/admin/*` routes and `/mfa/setup` itself until the `aal2` claim is present. Existing factors are managed under `/admin/settings`.
7. Replace the default photo from `/admin/profile` by uploading an avatar. The same page edits the name and headline shown on public blog bylines.
8. Guest writers register at `/blog/signup` and write at `/blog/write`. Their posts are `pending` until the owner approves them from `/admin/blog`; request-changes feedback is shown back in the writer's dashboard. Writers do not need MFA and cannot publish directly.
9. Add properties and their owners from `/admin/property`; the ownership roster must total exactly `100.00`. Store property deeds, khatian, maps and other PDFs under `/admin/documents`; every object is private and downloaded through a short-lived signed URL from `/api/documents/[id]`. Add dated `unit_conversions` only when an actual source factor is known; the original area unit is always preserved.
10. For automatic scheduled publishing, set the GitHub repository secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` and ensure the cron workflow has permission to run. The service-role key stays in GitHub Secrets and is never present in the Worker or a `NEXT_PUBLIC_*` value. Manual publishing from `/admin/blog` remains available without this job.

The migration creates the `portfolio` (public) and `documents` (private) buckets. Upload limits are 5 MiB for images and 20 MiB for documents; the app additionally caps avatar uploads at 5 MiB and resumes at 10 MiB.

## 2. Cloudflare resources

Set your account in Wrangler, then create the only remote resource the Worker needs:

```bash
npx wrangler login
npx wrangler kv namespace create RATE_LIMIT_KV
```

Copy the returned KV namespace ID into the `RATE_LIMIT_KV` binding in `wrangler.jsonc` (an ID is already present from the initial setup; replace it if you recreate the namespace). This namespace is free and backs the app-level login/MFA/contact rate limiter.

No R2 bucket, D1 database or Durable Object is required: `open-next.config.ts` uses OpenNext's default dummy cache overrides and all public routes render dynamically (`force-dynamic`). This keeps the deployment entirely on the free plan, even when R2 asks for a payment method. The trade-off is that every public request reads from Supabase instead of serving a cached ISR entry; content is always fresh.

Update `vars` in `wrangler.jsonc` to the real Worker URL and Supabase URL/publishable key. Also export them in the build environment, because `NEXT_PUBLIC_*` values are inlined into client bundles at build time:

```bash
export NEXT_PUBLIC_SITE_URL="https://sadi-hub.<account>.workers.dev"
export NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
```

Optional server-only configuration:

```bash
npx wrangler secret put RESEND_API_KEY
```

`RESEND_API_KEY` makes `/api/contact` email submissions through Resend. Set `CONTACT_FROM_EMAIL` to a verified sender on your Resend domain for production; the default `onboarding@resend.dev` only delivers to the Resend account owner. `CONTACT_TO_EMAIL` overrides the recipient (default `mdsksadi2@gmail.com`), and `CONTACT_WEBHOOK_URL` remains available as a fallback when no Resend key is set.

Never add `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or Cloudflare API tokens to the Worker, `wrangler.jsonc`, or a `NEXT_PUBLIC_*` variable.

## 3. Build and deploy

Use Node.js 26:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run cf:build
npm run check:size
npm run check:secrets
npm run cf:deploy
```

`check:size` runs `wrangler deploy --dry-run` and enforces Cloudflare's current 64 MiB **uncompressed** Worker limit (the old 3/10 MiB compressed caps were removed on 2026-09-04). Gzip size is reported for information only. If the limit is exceeded, move large assets or generated data out of the Worker bundle.

`RATE_LIMIT_KV` is required in production: login, MFA setup, and contact rate limiting fail closed when the binding is unavailable. The in-memory fallback is only for `next dev`.

For a preview deployment, change the `name` and `workers.dev` route in `wrangler.jsonc` (or pass `--env`) before building/deploying. Point the preview Supabase Auth site URL at the preview origin.

## 4. Caching behavior

- All public pages, including the `/about` portfolio hub, standalone section routes, `/projects/[slug]`, `rss.xml` and `sitemap.xml`, use `export const dynamic = "force-dynamic"` and render on every request. Content published in the admin UI appears immediately on reload.
- Admin pages and API routes are dynamic; `/admin/*` (including all `/admin/finance/*` screens), `/mfa/setup`, `/blog/write`, `/blog/account`, `/blog/login`, `/blog/signup`, `/api/contact`, auth redirects, and refreshed sessions include `private, no-store, max-age=0`.
- No R2 incremental cache, Durable Object queue or D1 tag cache is deployed. `open-next.config.ts` uses the default dummy overrides, so `revalidatePath()` calls in Server Actions are harmless no-ops.
- Static assets (`/_next/static/*`, `icon.svg`, `robots.txt`) are served by Cloudflare Workers Static Assets, not the Worker.

## 5. Post-deploy checklist

- [ ] Top-level nav is Home `/`, Blog `/blog`, About `/about`, Contact `/contact`; each returns 200.
- [ ] `/about` shows the Experience, Education, Skills, Projects and Resume sections in that order, with working on-page anchors.
- [ ] Standalone deep links `/experience`, `/education`, `/skills`, `/projects`, `/projects/[slug]` and `/resume` still return 200.
- [ ] `sitemap.xml` and `robots.txt` use the production origin and include the top-level and About-hub routes.
- [ ] A draft portfolio row is not visible on `/about` or its standalone route; publishing it appears immediately on reload.
- [ ] `/admin/dashboard` redirects unauthenticated visitors to `/admin/login`.
- [ ] `/blog/signup` creates a writer account; `/blog/write` redirects unauthenticated visitors to `/blog/login` and does not require MFA.
- [ ] A writer submission appears under “Waiting for review” at `/admin/blog` and stays invisible on `/blog` until approved; approved posts show the writer's name and photo.
- [ ] A reader comment posts from an article and stays hidden until approved at `/admin/blog/comments`; share buttons and copy-link work on a published post.
- [ ] The owner's avatar upload at `/admin/profile` replaces the photo shown on the home page and blog bylines.
- [ ] A new owner is redirected from `/admin/login` to `/mfa/setup` and cannot reach `/admin/*` before verification.
- [ ] Password sign-in without a verified TOTP factor cannot access `/admin/*`.
- [ ] `/api/resume` returns the PDF bytes with `application/pdf`, and no storage URL or private object path appears in the `/about` or `/resume` HTML.
- [ ] Contact form rejects invalid input and respects rate limits; server logs contain no sender PII when no webhook is configured.
- [ ] `/admin/finance`, `accounts`, `transactions`, `transfers`, `contacts`, `lending`, `borrowing`, `donations`, `reports`, `rates`, `/admin/property`, `/admin/documents` and `/admin/audit-logs` redirect unauthenticated visitors and return `Cache-Control: private, no-store`.
- [ ] An income, an expense and a transfer produce the expected account balances; loan repayments cannot exceed principal; donations are immutable and corrections add separate ledger rows.
- [ ] A missing exchange-rate snapshot fails the mutation with a clear message; after adding a rate the translated amount appears with its original currency and rate.
- [ ] A property with owners totalling `100.00` is created; a roster totalling `99.99` is rejected; a valuation appears in history and updates the ESTIMATED current value.
- [ ] A private document uploads, is listed only for the owner, downloads through an expiring signed URL, and cannot be fetched directly by an anonymous user.
- [ ] `/admin/dashboard` shows date/country/currency filters, per-currency values, translated net worth with disclosed rates, and missing-rate warnings where applicable.
- [ ] `/api/exports/csv?resource=ledger` and `/api/exports/pdf?report=monthly` require the owner, return `private, no-store`, and never include storage paths or secrets.
- [ ] Admin, setup, contact, finance, property, documents, audit, export and auth-redirect responses include `Cache-Control: private, no-store`.
- [ ] `npm run check:size` and `npm run check:secrets` pass in CI.

## 6. Operational notes

- Supabase free projects pause after inactivity. Use a keep-alive job or upgrade if the site must always be warm.
- Rotate Supabase and Cloudflare credentials from their providers; never commit replacement values.
- The current application does not use a custom domain by default; Cloudflare assigns a `workers.dev` URL.
- Nightly encrypted backups, retention, restore verification and key rotation are documented in [`docs/BACKUP.md`](BACKUP.md). The nightly workflow needs `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `AGE_RECIPIENT` secrets; restore verification additionally needs `AGE_PRIVATE_KEY` and a disposable `VERIFY_DB_URL`. Encrypted dumps are stored in the private Supabase Storage bucket `backups`.
- Scheduled posts are published every 15 minutes by the `publish.yml` workflow through the service-role-only `publish_due_posts_for_cron()` RPC. If the secrets are absent, publishing remains manual from `/admin/blog`.
