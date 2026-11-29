# City Cost v1.1 — Restore the Simple, Effective Method

## Hill-climb section in the methodology (29 November 2026)

Owner: add the hill-climb experiments and plot to the methodology, with clearer labels and annotations.

- [x] Static annotated figure generated on the research branch (`plot-hill-climb.mjs`, commit `72a4b99f`); light-only
      copy in `public/figures/city-cost-hill-climb.svg`.
- [x] `docs/product/city-cost-methodology.md` section 11 "How v1.2 was found" with scoring, acceptance rule, panels,
      figure, findings and numbered key; later sections renumbered; "38 changes" corrected to 30 judged changes.
- [x] `/estimates` tile "How v1.2 was found" mirrors the section.
- [x] Merged as PR #26 (`036a4238`) and deployed on 29 November 2026 (`sha-036a423`).

## Model-agnostic city generation (19 November 2026)

The owner asked that users can generate city costs with any model and reasoning effort, Haiku included, and asked
for cheap tests of other Claude models and efforts on the subscription (not the paid API).

- [x] Haiku 5.5 Max on Luna's exact v1.2 prompts (research lane 108): stopped at 96 of 333 cities by the owner. Early
  read: about 0.012 worse than Luna after correction; every answer used more output (median about 230k tokens) than
  one API request allows.
- [x] Subscription sweep, 20 hash-chosen dev cities (lanes 110 to 118): Haiku low to max, Sonnet low/high/xhigh,
  Opus medium. Every setting answers every city; only Haiku max exceeds the app's limits. With its own correction
  Sonnet xhigh equals Luna (0.176); Luna's table applied to other models helps but loses most of that.
- [x] Provider contract for every transport: effort ladder on truncation, output limit clamped to model ceilings,
  Gemini given the configured limit (was 3,000), search allowance passed by the caller (v1.2: six).
- [x] Anthropic: streamed requests, `max_uses` from the prompt, `pause_turn` resumption, `stop_reason` checks for
  truncation and refusal, dynamic search tool for Fable/Mythos.
- [x] Correction table chosen by answering model, with `fittedFor`/`fittedForModel` provenance; re-correction uses
  the estimate's stored model.
- [x] Tests: stream reader, model limits and ladder, Anthropic/Gemini/chat-completions contracts, correction selection,
  search allowance at the generation boundary.
- [x] Provider requests use an undici agent without Node's 300-second header/body timeouts, so the configured request
  timeout is the only limit for every transport (owner approved the package install).
- [x] Security updates (owner approved): Next.js 16.4.2 → 16.4.6 (cache disclosure advisories), undici 7.30.2 (high
  advisory in 7.16), eslint-config-next 16.4.6, and non-breaking audit fixes (vitest 4.1.12, typescript-eslint,
  minimatch, postcss-selector-parser). Remaining: four moderate advisories in the dev-only drizzle-kit/esbuild chain,
  already at the latest drizzle-kit (0.31.11); npm's only offer is a breaking downgrade.
- [x] Superseded: the 333-city collections for Haiku high and Sonnet xhigh (lanes 119, 120) are no longer needed; the
  two-layer correction below needs 40 to 80 cities per model. PR 23 merged on 19 November 2026 (squash `dc4df0ec`),
  after restoring the optional `@emnapi/runtime` lock entry that npm on Windows had pruned again.

## OpenAI models extended to 80 cities (20 November 2026)

Owner direction: give every measured model 80 reference cities, starting with Luna max, then rebuild Sol and Terra's
factors, regenerate the Methodology comparison, open a PR and deploy.

- [x] codex exec lanes 126 (Luna max rerun), 127 (Sol max) and 128 (Terra max), 80 cities each, over three ChatGPT
  usage windows with scheduled restarts.
- [x] Rebuilt model adjustments `v1.2-model-adjustments-2026-11-20` and the comparison data; page and docs say 80 cities.
- [x] PR 25 squash-merged as `c690c354`; Production checks run 44583128242 published `sha-c690c35`. Deployed through the
  visible VPS queue runner after a verified backup, keeping the previous image for rollback. Health passes, pre/post
  business-table counts match, and all 531 stored v1.2 estimates still resolve to GPT-6 Luna.

## Two-layer correction and model comparison (19 November 2026)

Owner direction: a full correction table per model and effort is not feasible as models arrive; implement the
two-layer plan and show the model comparison on the Methodology page.

- [x] 80-city lanes for every Haiku and Sonnet effort and Opus low/medium/high (lanes 130 to 142), 40-city lanes for
  Sol and Terra (124, 125); costs per city at list prices.
- [x] Leave-one-model-out analysis: model layer on Luna's country table; half the pooled adjustment for unmeasured
  models (0.192 against 0.208); calibrated factors shrunk towards the other models with n / (n + 20); one entry per
  model, efforts pooled.
- [x] App: `city-cost-model-adjustments-v1-2.json`, model-aware correction version, `cityCostModelKey` for stored
  runtime suffixes (all 531 library v1.2 estimates resolve to Luna and stay unchanged in a recorrect dry run).
- [x] Research: `build-model-adjustments.mjs`, `score-adjustments.mjs`, `calibrate-model.mjs`,
  `export-model-comparison.mjs`.
- [x] Held-out confirmation, read once: the model layer improves Haiku, Sonnet and Opus (low) on 40 held-out cities each;
  direction consistent, intervals include zero individually.
- [x] Methodology page: "Choosing a model" chart (accuracy, cost, time) and the two-layer description.
- [x] PR for `feat/two-layer-city-cost-correction` opened after PR 23 merged.
- [x] Owner-requested rollout (19 November 2026): PR 24 squash-merged as `889ec0c6`; Production checks run 44545640264
  published `sha-889ec0c`. Deployed through the visible VPS queue runner after a verified backup, keeping the previous
  image for rollback. Local and public health pass; pre/post business-table counts match. All 531 stored v1.2
  estimates resolve to GPT-6 Luna under the new model key, so the two-layer correction leaves every stored city
  unchanged (the runner image has no recorrect script; the stored labels were checked in the container instead).

## Branch cleanup (27 October 2026)

- [x] Refresh local/origin refs and inspect every branch and worktree; Hong Kong's patch is already present on main.
- [x] Remove the deployed `codex/hong-kong-climate` branch locally and on origin; the remote deletion is guarded against a changed head. Main and both intentional research branches remain.
- [x] Retain `research/city-cost-accuracy` and its active worktree, and the intentionally archived `feat/city-cost-methodology-v6` research branch.

## Hong Kong climate investigation and fix (27 October 2026)

- [x] Owner-approved fix: select Hong Kong's PPLC city result. Three provider regressions fail before the change and pass afterward; a fourth verifies explicit retry replaces a saved ambiguity failure and subsequent reads reuse the recovered climate.
- [x] Read-only real-provider collection through `fetchCityClimate`: correct city coordinates, twelve valid months, November 21.9533 C and 48.56 mm/month. No live or local saved climate was changed.
- [x] Repository baseline: TypeScript, production build, all 568 tests in 90 files and methodology check pass; focused ESLint passes. Sandbox-only local HTTP/packaging failures are resolved by rerunning outside the sandbox. Prepared on `codex/hong-kong-climate` for review; live deployment remains separate.
- [x] After deployment, Retry climate recovers Hong Kong. The live planner shows November 22.0 C mean and 49 mm/month rainfall after a full reload, with no missing-climate warning.
- [x] Owner-requested rollout: PR #22 merged as `a87e07ee`; Production checks run 40628404313 passes and publishes `sha-a87e07e`. Deployed through the existing visible VPS runner after a verified backup, retaining the previous image. Local/public health pass and pre/post business-table counts match.
- [x] Inspect the live planner: Hong Kong has no saved climate; its authenticated climate GET returns null.
- [x] Reproduce the resolver failure from current Open-Meteo results: Hong Kong city (PPLC) and island (ISL) both pass the exact-name filter, but their population ratio is 6.19 rather than the required 10. The local saved failure also says "City coordinates are ambiguous."
- [x] Initial investigation: validate the city-coordinate archive with the production parser; all 1,826 days and twelve months pass. Record the remedy: constrain `HK|Hong Kong` to the PPLC city result, add a regression test and explicitly retry the saved failure after deployment. Application source and production data were unchanged at this investigation stage.

## Model dropdown, reasoning-effort fix and more providers (23 October 2026)

The owner asked for model and effort dropdowns instead of typed model names, reported that GPT-6.1 Sol offered no
effort choice, and asked for a broad set of additional providers plus a Settings section for provider keys.

- [x] Model dropdown (`ModelSelect`) replaces the model text box, datalist and button grid on the planner and dataset
  generation forms, both transport dialogs and plan-import generation.
- [x] Effort fix: the family regexes did not match current IDs (GPT-6.1 Sol and Astra, Claude 5.x, Gemini 3.x), so
  they fell back to "None". Efforts now come from a generated OpenRouter `supported_efforts` table, then family rules.
  The dialogs fall back to `max` or the model's highest effort, never to an unsupported "None".
- [x] Transport bugs found while checking every model: Claude Opus 4.7+, Sonnet 5+ and Fable reject `budget_tokens`
  with HTTP 400, so Claude 4.6+ now gets adaptive thinking with `output_config.effort` and the dynamic web search
  tool; Gemini 3+ gets `thinkingLevel`; efforts a model rejects are no longer sent.
- [x] Ten providers added from their documentation (`docs/product/llm-providers.md`): xAI, OpenRouter, Groq,
  Perplexity, Mistral, Z.ai, DeepSeek, Together, Fireworks, Cerebras. City generation lists only the nine with web
  search. Production refuses all thirteen server keys. Endpoints were probed without keys; no real-key call was made.
- [x] Settings → Provider API Keys: every provider's key, using the existing opt-in browser store.
- [x] Defaults are each provider's cheap, fast, recent model (Anthropic moves from Sonnet 4.6 to Haiku 5.5, Gemini
  from 2.5 Flash to 3.5 Flash-Lite), chosen by `npm run models:refresh` under family rules so a new release replaces
  them; replaced defaults are retired and saved selections of them migrate.
- [x] Unit tests for each transport's request shape and search detection; Playwright selectors updated. Of the 25
  affected Playwright tests, the model-picker specs pass; five (multiple-city-additions ×2, planner collapse/expand,
  provider-interactions, provider-session-key) fail identically with these changes stashed, so they predate this work.
  Two failed provider-session-key runs left Sydney legs 1039 and 1041 behind; deleted with the owner's approval.
- [ ] Owner: exercise at least one new provider with a real key; search detection for new providers is unverified.

## Clearer new-city button labels (23 October 2026)

In the Add Leg dialog the footer's Add City button (which opens LLM generation) read like the form's Add another city
button (which adds an existing-city row). The owner chose "Generate New City".

- [x] Generate New City replaces Add City in the Add Leg footer, on Dataset, in the city search's create option and the
  empty dataset filter; the Add Leg row button becomes Add another leg. The generation dialog's own Add another city
  is unchanged.
- [x] Update the unit footer check and Playwright selectors.

## Repository tidy-up (21 October 2026)

The owner asked for the public repository to carry only files useful to a reader, with retired research kept off
`main`.

- [x] `.gitignore`: agent and tool folders (`.agents/`, `.codex/`, `telemetry/`), `.local-test/`, `nginx/certs/`;
  local excludes moved into it; empty and stale local folders deleted after unlinking their junctions.
- [x] Move `PLAN.md` and `LOG.md` to `docs/dev/`; archive the v1.1 loop prompt and the v4 methodology, handoff and
  plans; rewrite links and CI path filters.
- [x] Tag `city-cost-v3-v4-research-final-2026-10-21`, then remove the v1 audit, v3 and v4 scripts, their 14
  `src/lib` modules and tests, fixtures, 35 npm scripts, two research prompts and their `data/reference/` files.
  Transport accuracy evidence stays.
- [x] `AGENTS.md` is the only project memory; `CLAUDE.md` is `@AGENTS.md`; the mirror script, npm scripts and CI
  step are removed.
- [x] Rewrite the `scripts/`, `data/reference/`, `docs/prompts/` and `docs/` READMEs to match what remains.
- [x] Baseline: types, build, methodology check pass; 535 tests pass, and `snapshot-import-atomicity.test.ts` timed
  out in `beforeAll` under full-suite load and passes alone (4/4). Relative links: only the seven pre-existing v6
  branch links in the archived v6.1 plan remain broken.
- [x] Commit, push `main` (fa31910a) and the tag.
- [x] Production checks pass on fa31910a in Linux CI (run 39658643575).
- [x] README accuracy: open registration, accounts and privacy, admin-only city generation, display currency, Node 24,
  deployment pointer to `docs/ops/production-launch.md` (the linked `deployment.md` was superseded). `.env.example`:
  v1.2 default, development-only fallback keys, unused Numbeo and Wise variables removed.
- [x] Privacy review of tracked files (owner-approved cleanup): `docs/ops/production-launch.md` rewritten as a general
  contract; the production handoff archived and reduced to a summary; host address, accounts, backup destination and
  schedule, personal record counts, mail-provider account details, Windows username and LAN address removed from
  this plan, `LOG.md` and a test fixture; `docs/ops/deployment.md` archived without private-project references.
  Machine-specific `AGENTS.md` sections moved to user-level memory (`~/.codex/AGENTS.md`, imported by
  `~/.claude/CLAUDE.md`). No secrets were found. Git history still contains the earlier text.

## Open registration (21 October 2026)

A new user's signup and resend showed "check your email" but sent nothing: their address was not in
`AUTH_ALLOWED_EMAILS`, and the routes answer unlisted addresses with a silent success. The owner chose to remove the
allowlist so any address can register; `AUTH_ADMIN_EMAILS` still limits shared-library writes.

- [x] Remove the allowlist from signup, resend, forgot-password, sign-in, session refresh, proxy and analytics.
- [x] Startup requires only `AUTH_ADMIN_EMAILS`; update tests, env examples and launch docs.
- [x] Run the baseline (types, 615 tests, build, memory and methodology checks); publish main.
- [x] Pass production CI (run 39649844448).
- [x] Deploy the new image on the VPS (running a22acd9b, healthy).
- [ ] The new user signs up again with the same address.

## Product analytics — MERGED, PUBLISHED AND CLEANED UP (21 October 2026)

Merge-readiness follow-up requested by the owner:
- [x] Integrate committed main through 88399203 into the analytics branch (clean merges).
- [x] Optimize Overview and Funnels; million-event queries meet the two-second target, with profiles.
- [x] Verify Linux/native runtime, runner/seed image builds and production container smoke checks.
- [x] Rehearse analytics migration, backup and restore against a protected copy of the deployed full package.
Main fast-forwarded to the verified analytics history. The port-3047 preview is stopped; both dependency junctions, the analytics worktree and its local branch are removed. Preview databases and verification results are preserved under .local/analytics-merge-2026-10-21T03-59-34-057Z. Main 54c22fac is pushed to GitHub. Production checks run 39541785109 passed, including image publication. The GitHub feature branch is deleted and its remote-tracking ref is pruned.

Owner-approved implementation on `codex/product-analytics`, worktree
`C:\Dev\holiday-spend-worktrees\analytics`. Self-hosted first-party analytics, collection enabled with a
Settings opt-out, indefinite retention, private reconstructable plan history and metadata-only LLM records.
Plan history and necessary diagnostics continue after behavioral opt-out. Public registration is a separate task.

- [x] Typed event catalogue, separate SQLite store, delivery/outbox, identity and preference controls.
- [x] Transactional plan revisions and provider-attempt instrumentation.
- [x] Browser and server product coverage, including failures, retries and currency changes.
- [x] Admin reporting, journeys, history, LLM and collection health.
- [x] Backup/restore, deletion tooling, tests, deployment and event/metric documentation.
- [x] Run the production Linux checks locally, including native modules and container authentication/analytics/restore/restart.
- [x] Publish main and pass GitHub production CI, including native tests, container smoke and image publication.
- [x] Remove the analytics worktree and its local/GitHub branches; preserve private test data and evidence.
- [ ] Measure the deployment host during an owner-authorized analytics rollout.

Visual thesis: the admin workspace uses the app's existing typography and primary colour, with a compact
filter bar, readable charts and unboxed tables. Content: overview, journeys, funnels, plans, LLM and health.
Interaction: tab selection and expanding details; no decorative entry animation.

Implementation: 52 instrumented route modules, 255 annotated controls including select changes, six admin views,
atomic planner/history writes, LLM attempt metadata, background exports and full-only analytics backup/restore.
Large report/export reads use a bounded read-only worker; erasure invalidates exports, including in-flight reads.
The optimized million-event mixed fixture takes Overview 1,352 ms, Journeys 4 ms, Funnels/retention 1,615 ms,
LLM 4 ms and Health 293 ms. History adds 12.80 ms p95 for 66 legs; a 250-event insertion transaction takes
683.64 ms. Fast fixture preparation rebuilds production indexes/summaries before timing reads and does not
measure ingestion throughput. Workstation results do not establish performance on the deployment host.
The same Linux million-event fixture takes 519 ms Overview and 540 ms Funnels/retention; history adds
8.35 ms p95. Linux native TypeScript, 99 files / 607 unit tests, production dependency audit (zero vulnerabilities), coverage,
memory and methodology checks pass. Focused Windows ESLint and types pass. Final container verification is
running after fixing the startup migration race exposed by 31 concurrent build workers.
The protected Linux rehearsal preserves all existing business table hashes (531 cities, two users, 70 legs,
80 saved plans), creates 82 labelled history baselines once, and restores both databases including report
summaries. Source: the deployed full package dated 2026-10-20T21:42:05.056Z; the package remains unchanged.
Earlier production browser flows pass for private history/opt-out and mobile reports/security.
Local merge preparation is complete. Deployment-host timing remains a rollout check.
Main through 88399203 is integrated locally, including deployment notes and the development route-types include.
Owner instructed keeping remaining changes local while deploying the existing app; do not push or open a PR until
the owner requests publication. Local optimization/rehearsal checkpoint: e276f112; latest-main integration: 517f8f3d. Final verification evidence follows.

**Status:** All 200 ranked destinations processed: 199 added and Malé deferred unsaved. Library 527, with dated costs, climate and photos; original data preserved. Comprehensive feature QA is merged to main through PR #13 (`bffc6e0`), with owner-approved authentication exclusions. Twenty-nine fixes are published through `488bbd3`, with final QA evidence and Settings test correction at `13bcec0`. Local imports and live OpenAI new/existing generation and transport checks are verified. The full sweep passes 103/107; all ten checks in its affected files pass unchanged on rerun. Settings' separate baseline correction passes five checks. The merged feature branches are removed. Prior product phases complete.

**Current phase:** App-side production preparation complete for `spend.projectinfinitesummer.com`. All 527 cities and personal data are preserved; private authentication, shared-library permissions and full migration/restore are verified. Windows baseline and Linux Docker/auth/backup/restart checks pass. The separate infrastructure repository owns host deployment; see `docs/ops/production-launch.md`.

**Phase 7A is superseded.** Its recorded route numbers are invalid: `scripts/check-webapp-performance.mjs:34` fetches
with `redirect: 'follow'` and no session cookie, so every route 307s to `/login` and the script measured the login
page seven times. See Phase 8 for the corrected evidence.

**Branch:** `main` — PR #13 merged the former `fix/comprehensive-feature-qa` branch, which started from main `1413f3f`, including PR #12 and PR #11.

**Last updated:** 20 October 2026

## Analytics review fixes and dashboard redesign — MERGED via PR #21 (21 October 2026)

Owner-requested review of the merged analytics feature, then fixes and a dashboard redesign, reviewed by the owner and
squash-merged as `164d645a`. Deployed 21 October 2026 17:20 UTC (see the production deployment section).

- [x] Device category: Safari and Firefox send no `Sec-CH-UA-Mobile`, so iPhones were recorded as desktop and server
  events said "unknown". One helper (`src/lib/analytics/device.ts`) now uses the hint, else the user agent.
- [x] Release label: built into the image as `sha-<commit>` by Production checks instead of defaulting to `local`.
- [x] Duplicate React key on every page (analytics and currency providers shared the user ID as their key).
- [x] Navigation: Analytics in the desktop sidebar for analytics admins; every nav link now has its own control ID
  (they all shared `desktop-sidebar.set-pending-href`, so "Controls used" could not tell them apart).
- [x] Dashboard redesigned on the app's PageHeader, Card, StatTile, Tabs, Input and table styles: administrators
  included by default, filters and tab kept in the URL, secondary filters behind "More filters", one date format,
  default range covering the current UTC day, readable event/action/step/health labels, no raw JSON, "You" for the
  viewer's account, plan names in Plan history, newest-first Journeys and Plan history, zero-filled daily chart,
  funnels as progress bars with an empty state, retention as tiles, Health as status tiles, Web Vitals at p75 with
  good/needs-work/poor ratings.
- [x] Playwright analytics opt-out test waited for neither the save nor the loaded switch state; made deterministic.
- [x] Baseline: tsc, build, 101 unit-test files (615 tests) plus 2 new files, memory/methodology/coverage checks, and
  the analytics Playwright tests (3 passed) against a copy of the local database.
- [ ] Follow-up: many auto-generated control IDs are not meaningful (`page.button.2`, `select-trigger.2`); rename them
  before production data accumulates so reports stay continuous.

## Production deployment — LIVE (20 October 2026)

Owner-requested deployment to the existing host shared with the blog. Host-specific details (address, accounts,
backup destination and schedule) are kept in the private infrastructure repository and are not recorded here.

- [x] Pre-deployment blog backup with an off-host copy, checksums verified.
- [x] CI publishes the tested runner image to `ghcr.io/mwilczynska/holiday-spend` (`:main`, `:sha-<commit>`); Compose
  pulls it, because the host is too small to build. First run `a6da106` passed and published; anonymous pull works.
- [x] Fresh owner-provisioned data snapshot, verified, transferred privately and restored; every manifest hash matched
  and integrity was `ok`. Settings installed as `.env.production.local` (600).
- [x] DNS for `blog.` and `spend.`; shared edge nginx on 80/443 with the blog frontend moved behind it (holiday-spend
  PR #20 and matching changes in the infrastructure and blog repositories). Cutover 22:51 UTC 20 October after a
  rehearsal on spare ports; the blog was unavailable for about 5 s.
- [x] One certificate for apex, www, blog and spend, renewed through the edge proxy; `certbot renew --dry-run`
  succeeds. Public check: all four names verify, `/api/health` ok, HTTP redirects to HTTPS, app security headers
  present.
- [x] Holiday Spend runs healthy on loopback and the private `edge` network only. Apex and www serve the landing page;
  old blog paths redirect to `blog.`.
- [x] Daily encrypted off-host backups for both applications, with retention, verification against the upload,
  failure and staleness email alerts, and city photos mirrored once rather than uploaded nightly. The scheduled run on
  21 October was the first fully successful one.
- [x] Analytics deployed 21 October 17:20 UTC as `164d645a` (release `sha-164d645`): backup first, previous image
  kept for rollback, healthy in 5 s, business data unchanged, `analytics.db` created with plan-history baselines,
  signed-out `/admin/analytics` redirects to sign-in, cross-origin event posts refused.
- [x] Account emails for admins (owner request after a new user's activity was hard to find under a pseudonymous ID):
  admin report responses include an ID-to-email directory; tables show emails and the Account filter lists them.
  Events stay pseudonymous in `analytics.db`; the privacy page says admins see the account email. Deployed
  21 October as `e41d90e4` (release `sha-e41d90e`): backup first, previous image kept, healthy in 4 s, data intact.
- [x] Host OS update on 21 October with safety copies first; all containers healthy and all public addresses 200 with
  valid certificates afterwards.
- [x] Owner password reset and first sign-in on `spend.`, and all three sites checked by the owner: everything works
  as intended (reported 21 October 2026).
- [ ] Restore test from the off-host backup into a new directory (owner deferred it, 20 October).

## Pre-deployment security hardening — COMPLETE on branch `security/pre-deploy-hardening` (20 October 2026)

Owner-requested review before the public launch; medium and low findings fixed.

- Cross-origin writes: the proxy refuses `/api/*` writes whose Origin or Sec-Fetch-Site shows another origin,
  including sibling subdomains such as `projectinfinitesummer.com`, which SameSite=Lax cookies treat as same-site.
- Email verification requires the account's password, so an earlier registration of an allowlisted address cannot
  keep a password the mailbox owner did not choose. A completed password reset also verifies the address. Signup
  answers the same for allowlisted and other addresses; sign-in spends one Argon2 verification for unknown accounts.
- Production startup refuses `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` and `GEMINI_API_KEY` (guests could spend them).
- The proxy also checks the allowlist; snapshot preflight now requires a full session check.
- Climate: non-admins may fill or retry a missing record (200 per hour), not replace a saved one.
- ID lists on bulk expense, reorder and tag routes are bounded; stale rate-limit rows and week-old expired tokens are
  purged hourly.

- Deployment blockers fixed: the v1.2 prompt was missing from the Docker image, file tracing, start script and
  entrypoint check (city generation would have failed in production); runtime prompts are now one shared list with a
  drift test. Security headers (CSP, framing denied, HSTS, Referrer-Policy, nosniff, Permissions-Policy) are sent on
  every response; a production build renders and hydrates its public pages without CSP violations. Signed-in pages
  were not checked in the browser under the CSP.

## Display currency — MERGED to main via PR #19 (20 October 2026)

Owner request: currency selection beside travellers and in Settings, at current rates.
Implementation used branch `codex/display-currency` in `C:\Dev\holiday-spend-worktrees\display-currency`.

- [x] Reuse Frankfurter and the dated exchange-rate cache; preserve stored AUD values.
- [x] Account preference shared by controls, totals, charts and cost editors.
- [x] Verify conversion, persistence, failures, mobile layout and project baseline.

Verification: 562 unit tests; two currency browser flows and three existing planner regressions; TypeScript,
focused ESLint, production build, memory mirror and methodology guard pass. Live EUR preference saves survive full
Settings/planner reloads at the 20 October 2026 observation. Browser tests use a seeded worktree database.
The worktree build warned about tracing across its dependency junction. Subsequent Linux PR checks passed both
Docker image builds and container startup verification; public-host deployment remains outside this change.
The owner approved publication, then requested merging PR #19 to main and removing the finished branch/worktree.
Linux production checks passed on PR head e59510c4, including Docker images and container startup.
PR #19 merged as ecae75c4. Its local and remote feature branches are deleted, and both dependency junctions are
unlinked. The temporary worktree is disposable after this final documentation push; the other agent's security
checkout and local changes are preserved.

## Mobile UI review — COMPLETE (20 October 2026)

Owner report: on the plan tab the pinned header left little room for the plan. Reviewed every route at 375×812.

- Planner header: below 640px it is one row (travellers, More menu, Add Leg) plus the plan summary; Sort, Save,
  Export, Import and Estimate Intercity Transport move into the More menu, and the descriptions are hidden.
  Height 373px → 125px. The content offset is measured rather than assuming the 56px desktop padding.
- Planner order on phones: banner, then legs, then summary, by-country, saved plans and climate (CSS order; the
  layout from 640px up is unchanged). Legs previously started about 1,850px down.
- Planner, Expenses filter and Settings traveller selects render their text on the server instead of a blank box
  until hydration.
- Compare Plans no longer shows "No comparison data available" before its first load.
- Bottom navigation: one icon size so labels align, "Compare" instead of "Compare Plans", and a labelled Sign out.
- Leg card headers on phones: photo and buttons share the first row; the city name, status and dates take the full
  card width below (previously the name wrapped one word per line).

Verified with Playwright at 375px (`mobile-layout.spec.ts`, new header, order and leg card test) and the desktop
planner regression specs. Not fixed: the Expenses header and explanation fill most of the first screen; Expenses filters are 32px tall; Compare Plans header
is about 160px. `planner-read-failures.spec.ts` fails its 5-second alert expectation on main as well (pre-existing).

## Dashboard chart country labels on mobile — COMPLETE (20 October 2026)

Owner report: on a phone, the country names above the cumulative spend chart overlapped.
`buildStaggeredCountryBands` assigned label rows assuming a 760px plot. The header strip now measures rendered label
and strip widths and assigns rows with `placeCountryLabels` (centred on the band, clamped inside the strip, first row
that clears the previous label). The estimated rows remain the pre-measurement fallback. Verified at 375px with 21
countries: no overlaps and no labels outside the strip, in 9 rows. Unit tests cover wide, narrow and edge cases.
Open option: hide the strip on narrow screens if 9 rows proves too tall.

## Dev sign-in from a phone on the LAN — COMPLETE (20 October 2026)

Owner report: on mobile, after entering the dev PIN, Enter dev mode and Sign in could not be pressed. Next 16 returned
403 for dev resources requested from the LAN origin (`192.168.x.x`), so the login page rendered but never hydrated
and its buttons kept their server-rendered `disabled` state. `next.config.mjs` now lists private-network ranges in
`allowedDevOrigins` (dev server only). Verified at 375px on the LAN address: the page hydrates and Enter dev mode
enables once a PIN is typed.

## Planner dates and performance — COMPLETE (20 October 2026)

Owner request: editing leg dates lags badly with 60+ legs spanning over a year, and a new leg is appended at the end
(dated in 2027), so moving it to 2026 recalculates and redraws a year of values and climate. Branch
`feat/planner-dates-performance`, worktree `C:\Dev\holiday-spend-worktrees\planner-performance`.

Causes found:
- Leg date inputs saved on every keystroke; typing a year saved dates in years 0002, 0020 and 0202.
- A new start date kept the old end date and stretched the leg (a 2027 leg moved to 2026 became ~400 nights).
- After any leg save the planner re-read all cities, countries, fixed costs and settings and replaced every leg and
  city object, and `handleUpdateLeg`/`handleReorder` changed identity on every save, so all cards re-rendered.
- Every card's city picker (`SearchableSelect`) built all 531 city options on every render even while closed (~38,000
  elements per full render with 72 legs); the largest cost in a CPU profile.
- `QueuedDraftSave.subscribe` reported its state as a new object, so all 72 cards rendered twice after load.

Done (commits `53eb616e`, `fa1abfba`, `d702d855`; 83 files / 550 tests pass):
- [x] 1. Add Leg and the planner new-city dialog take start date, end date and nights (linked; start defaults to the
  trip's last check-out day). Dated legs are inserted in date order server-side, in one transaction.
- [x] 2. Date and nights inputs save on blur, Enter or a 700 ms pause, only when valid (`SettledInput`); dates must be
  real 2000-2100 dates and legs at most 366 nights (POST, PUT, create-with-city). A new start date moves the leg.
- [x] 3. Leg saves re-read only `/api/itinerary`; unchanged leg/city objects are kept (`reuseUnchangedById`); stable
  callbacks via refs.
- [x] 4. Trip climate renders from deferred values; city picker options built only while open; one render per card on
  mount.
- [x] 5. Measurement. Production builds of main and this branch on identical 72-leg copies, headless Chromium,
  3 runs each (wall time / main-thread blocking): page load 1.4-2.3 s / up to 0.78 s -> ~1.0 s / 0.03 s; date edit
  1.5-1.7 s / ~1.5 s -> 0.35-0.47 s / 0.15-0.36 s; typing a year 4.1-4.3 s / 3.7-4.0 s with 4 saves -> ~0.85 s
  (including 0.5 s of typing) / 0.13-0.34 s with 1 save; status change 1.6-2.1 s / 1.4-2.0 s -> 0.4-0.8 s /
  0.2-0.5 s; C/F 0.6 s / 0.4 s -> 0.25 s / 0.1 s; open Add Leg ~0.32 s -> ~0.28 s; collapse all ~1.0 s both;
  expand all 0.77 s / 0.55 s -> 1.2 s / 1.0 s (it now mounts the bodies; rendering it as a transition was tried and
  was slower overall, so it was reverted). Elements on the page 13,291 -> ~4,400. An edit now re-renders 2 cards
  (was all 72, twice). Commits `a100f033` (lazy bodies), `835896a2` (lock via context).
  Other pages (production): /dataset renders ~27,000 elements and 4.9 MB of HTML and blocks 0.5-0.6 s on every load
  (all 531 cities in the table); search there is acceptable (worst keystroke ~0.18 s). /plan HTML is 1.1 MB, mostly
  the embedded city library. Dashboard blocks ~0.17 s; compare, track, estimates and settings do not block.
- [x] 6. Docs: CLAUDE.md/AGENTS.md product behaviour. Playwright planner specs (8 files, 21 tests) pass against the
  branch dev server; `planner-edit-failures` now expands a reloaded card before reading its transport fields. Under
  the slow webpack dev server two specs needed a longer timeout (`--timeout=120000`); they pass.
- [x] 7. Merged to main as PR #17 (`9384c1c5`); worktree and branch removed. Follow-ups worth considering: paginate or virtualize the dataset table; stop
  embedding all city cost fields in the planner HTML; per-card unit via context so C/F re-renders only climate.
  Note: `src/lib/snapshot-import-atomicity.test.ts` failed once under load (4 skipped) and passed on rerun.

Test setup (removed with the worktree after merge): `.local-test/` held the database and photo copies, a generated test
PIN, and `measure-planner.cjs`, `profile-planner.cjs`, `load-requests.cjs`. Dev server config `planner-perf-dev` in
the main checkout's `.claude/launch.json` (port 3003, webpack, `AUTH_DEV_PIN` from the test PIN). Restore
`.local-test/travel.pristine.db` over `travel.db` (server stopped, delete `-wal`/`-shm`) before each measurement run.
The `perf-baseline` worktree (detached `origin/main`) can be removed: unlink `node_modules` and
`.next\standalone
ode_modules` junctions first.

## City cost v1.2 rollout — IN PROGRESS (18 October 2026)

Owner decisions (18 October 2026), from the city-cost hill-climb research (`research/city-cost-accuracy` branch, tag
`city-cost-research-r3-2026-10-17`, final report https://claude.ai/artifact/JEbTYYGxwwT3ziAbeZW1AS): adopt bundle 022 as
v1.2; correct food, drink, 3-star and 1-star; 4-star follows the corrected 3-star (x1.80); hostels stay uncorrected
until year-typical hostel references exist; regenerate the whole library under v1.2; build the exchange-rate
recompute first. Work happens on `feat/city-cost-v1-2` in its own worktree.

- [x] 0. Tag the research branch (`city-cost-research-r3-2026-10-17`).
- [x] 1a. v1.2 prompt `docs/prompts/llm_prompt_new_cities_v1_2.md` (identical to the research's 102 prompt).
- [x] 1b. Correction table `src/lib/data/city-cost-corrections-v1-2.json` (country within region, k=3, 475 cities),
  built by the research branch's `build-production-corrections.mjs`.
- [x] 1c. `src/lib/city-cost-methodology-v1-2.ts`: correct USD anchors, then the unchanged v1.1 materialization;
  dispatch, persistence (`llm_city_generation_v1_2`, raw and corrected anchors, correction), provenance, planner
  identity and agent batch prompts; v1.2 default with v1.1 and v1 rollbacks; tests and `methodology:v1.1:check`.
- [x] 1d. Baseline: TypeScript, production build, 79 files / 515 tests, memory mirror and methodology check pass.
- [x] 2. Exchange-rate recompute without a model call: `src/lib/city-cost-fx-refresh.ts`, ECB cross rate
  (`src/lib/usd-aud-reference-rate.ts`; the RBA tables refuse automated downloads), `scripts/refresh-city-cost-fx.ts`
  (`--dry-run`) and admin `POST /api/cities/exchange-rate-refresh`. Hand-edited fields are kept; previous rates are
  kept as `fxHistory`. Verified on a database copy: 333 cities refreshable, 194 need regeneration first; rerun is a
  no-op. Dataset provenance shows rate, date and source. Not yet run on the live library.
- [ ] 2b. Schedule the refresh (daily or weekly) and add a planner "prices as of" note.
- [x] 3. Image verification by Codex Luna Max workers: 525 of 529 photos ok. Mykonos and Santorini showed municipality
  maps (PNG), Palermo a church interior and Oaxaca the state's mountains. Fix on `fix/city-photo-review`: the lookup
  rejects PNG and GIF files whose names mark a map, flag, coat of arms, logo or diagram (a blanket PNG rule would have
  removed 19 good photos and left four cities without one), and Palermo and Oaxaca use their own Wikidata item's
  photo. Only the four flagged cities were refreshed; a read-only comparison of all 529 picks
  (`scripts/diff-city-image-picks.ts`) also showed six cities whose Wikipedia lead image has changed since collection,
  left unchanged. Verdicts on the research
  branch (`research/city-images-review/2026-10-18`).
- [x] 4. Hostel correction (19 October 2026, owner request). Year-typical hostel references (research panel R4:
  Hostelworld near-term prices scaled by the same city's Booking.com six-date seasonality, region median as fallback;
  median scale 1.08) on the research branch. Leave-one-city-out on the development cities: dorm error 0.323 to 0.232,
  private room 0.401 to 0.235, so hostel factors are enabled. Table `v1.2-corrections-2026-10-19` (panel R4): global
  dorm 0.77, private room 0.70; the six existing anchors' factors are unchanged. Cocktail and wine stay uncorrected.
  `scripts/recorrect-city-costs.ts [--dry-run]` re-applies the table to stored raw anchors at the stored exchange rate
  without a model call, keeping hand-edited fields and the replaced anchors in `correctionHistory`. On a database copy
  it changed only hostel fields (dorm median x0.77, private room x0.69) in 529 cities; a rerun is a no-op. Branch
  `feat/hostel-corrections`, merged as PR #16. Applied to the live library on 19 October 2026 after a verified
  backup (`C:\Dev\holiday-spend-backups\pre-hostel-recorrect-2026-10-19`, 531 cities, 1060 photos): 529
  cities re-corrected, no hand-edited fields, rerun a no-op. Wulong and Chaozhou were added on 19 October under v1.1
  and store no raw anchors, so they keep uncorrected values until regenerated under v1.2. Both were regenerated under
  v1.2 on 20 October 2026 from Codex Luna Max answers (research branch,
  `research/library-regeneration-v1-2/followup-2026-10-20`); the whole library is now on v1.2 with table
  `v1.2-corrections-2026-10-19`. Cause: `.env.local` set `CITY_COST_METHODOLOGY_VERSION=v1.1`; the owner changed it
  to `v1.2`.
- [x] 5. Library regenerated under v1.2 (18-19 October 2026): all 529 cities saved through the app's own path from
  Codex Luna Max answers (prompts, answers and save results on the research branch,
  `research/library-regeneration-v1-2`). Verified backup first:
  `C:\Dev\holiday-spend-backups\pre-v1-2-regeneration-2026-10-18`. Each wave was reviewed against current
  values before saving; Nagasaki was set aside and re-answered (the second answer matched), and Puerto Vallarta and
  Sacred Valley were rejected by the app for stale RBA observations and re-answered. Median change new/old: 3-star and
  4-star 0.67, 1-star 0.94, hostels 1.08-1.09, mid-range food 1.02, moderate drinks 0.97. Every city now stores USD
  anchors, so the exchange-rate refresh covers all 529 (dry run; not applied, rates are two days old).
- [x] 6. Documentation refresh: methodology document and `/estimates` (v1.2 steps, correction, accuracy, keeping
  prices current, history), CLAUDE.md/AGENTS.md (v1.2 active method; research section replaces "methodology testing
  is closed"), research summary `docs/research/city-cost-accuracy.md`, README. Baseline passes (79 files / 515 tests).
  GitHub repository description and topics wait for owner approval.

## Development indicator — COMPLETE (12 October 2026)

- [x] Hide the Next.js development indicator with `devIndicators: false`. Configuration syntax, Next.js configuration loading for development and production build phases, memory mirror and diff whitespace checks pass. Ready for commit and push.

## Multiple city additions — COMPLETE (12 October 2026)

- [x] Let Add Leg accept several existing cities with separate nights, preserving entry order.
- [x] Let planner and dataset generation accept several missing cities with shared provider settings.
- [x] Offer Add City from city searches and prefill the searched name, including when fuzzy results exist. Dataset's empty filter also offers it.
- [x] Keep confirmed additions separate from pending drafts after partial failures; retry only pending entries.
- [x] Verify browser regressions, TypeScript, production build, unit tests and memory mirror. All 13 form checks plus authentication pass, with the last card-expansion check rerun after its hydration helper correction. All 507 unit checks pass, including unchanged isolated reruns for two loaded files. Ready for commit and push.

Add another city is available in Add Leg and both generation dialogs. Search shortcuts preserve the typed name and planner nights. Confirmed additions are removed from the pending batch; failed and queued drafts remain available. No methodology, provider transport or personal data changes.

**History note (19 September 2026).** The `Claude-Session` trailers were stripped from nineteen commits, rewriting the 35 commits from 3 September to the tip. Trees are unchanged, but every SHA from 3 September onward is new, and the checkpoint hashes below were updated to match. See docs/dev/LOG.md for the mapping and the setting that produced the trailers.

**Latest implementation checkpoint:** `e3e9045` — private production auth, complete database/photo migration and backups, supported runtimes and Linux container verification. Windows build/TypeScript and all 77 files / 507 tests pass. [Linux CI](https://github.com/mwilczynska/holiday-spend/actions/runs/38285498810) passes the full baseline, dependency audit, Docker builds, native modules, real sign-in, permissions/revocation, read-only-source backup/restore and restart.

**Previous city-library checkpoint:** `d94a04f` — settlement photo selection, following the ranked-run geocoding fixes. TypeScript, production build, all 74 files / 485 tests, memory mirror and v1.1 guard pass. The earlier feature QA checkpoint is `488bbd3`, including all 29 fixes and manual miscellaneous planner expenses (`a3f0f71`).

**Previous product checkpoint:** `caf6933` — shared saved keys, clickable city choices, configured transport limits, Stop and failed-leg retry. It follows `515c445` actionable credential-safe failures and deadlines, and `1581388` request limits/current discovery/GPT-6 Luna max default on merged main (`c459cfd`).

**Latest publication:** Ranked batches 1–19 pushed separately, through ranks 181–190 at `bed6d62`; this milestone records the final batch, 191–200. European closure records all 64 additions below. Earlier [PR #13](https://github.com/mwilczynska/holiday-spend/pull/13), merge `bffc6e0`, preserves the individual fix commits. Final QA evidence is `13bcec0`; publication preparation is `9a4c53a`.

**Next action:** Deploy through Project Infinite Summer using the production handoff: transfer/restore private data/settings, configure HTTPS/proxy, complete owner reset/verification/sign-in, and configure daily/off-host backups. No ranked collection remains queued. Malé stays unsaved because its response substituted resort alcohol prices for unavailable city prices; the v1.1 contract requires positive anchors and cannot represent that absence.

## Production preparation — APP READY; HOST DEPLOYMENT PENDING (12 October 2026)

Owner authorized completing the deployment/authentication readiness work. Project Infinite Summer owns the landing page, public proxy, DNS, TLS and production cutover; this repository owns app changes and a reviewed deployment handoff. The owner supplied their real email privately for provisioning; do not commit it or credentials.

- [x] Upgrade to Next.js 16.4.0, React 19.3.0 and Docker Node 24; migrate asynchronous framework APIs, proxy and lint configuration. Production dependency audit: no known vulnerabilities. Build and TypeScript pass.
- [x] Package all four runtime prompts, local font, a writable persistent database/photo directory, strict container startup validation and readiness checks; standardize the database path and refuse reseeding a nonempty library.
- [x] Add consistent database/photo snapshot, full-library export, restore verification and backup tooling. All 527 cities and 1,054 photos verify; every original table hash still matches the pre-work backup.
- [x] Enforce private registration/sign-in, owner/admin library writes and current server-side session checks. Signing in initializes preferences without claiming unowned records.
- [x] Prepare a private production copy with the owner's real identity and unchanged ownership/data; revoke copied local credentials/sessions. Independent restore matches the production package. Catalogue-only package contains no personal records.
- [x] Verify native-auth registration, verification, delivery failure recovery, token expiry/reuse, reset/change-password, revocation and guest/admin permissions. All 77 files / 507 tests pass. Owner entered a domain-restricted Resend key privately; sending domain verified and authorized test delivered. Approved DMARC TXT is publicly visible. Live HTTPS account-email links remain a deployment check.
- [x] Update production documentation and integration contract for Project Infinite Summer, including exact private package/settings paths in `docs/dev/handoffs/production-launch.md`. Keep private settings outside Next.js's local automatic environment loading. Add Linux Docker/native-auth/backup smoke workflow; its result must be checked after publication.
- [x] Run the required baseline, commit/push verified milestones, and complete the app handoff. Final code `e3e9045` passes Linux CI including both images, native auth and production backup/restart checks. Host-only launch checks remain explicit below and in the handoff.

Local evidence: production build, TypeScript, 507 tests, memory mirror, v1.1 guard, dependency audit and full restore/data-hash audit pass. Linux CI also passes all baseline/container checks. Remaining external work: transfer/restore on the host; spend DNS/TLS/private proxy; first owner reset/verification/sign-in; daily/off-host backup configuration and public-host checks. Existing blog/volumes stay in place. Docker is not installed locally.

### Publication and CI repair history — 12 October 2026

Publication: implementation committed and pushed at `9a36b83`. First Linux run rejected a missing optional Sharp/WASM dependency in the lockfile generated by local npm 11.6.2. Regenerated metadata with CI's npm 11.19.0; locked application versions are unchanged, clean-install dry run passes, and production audit remains zero. Publish this repair and check the next Linux run before closing the handoff.

Lockfile repair published at `c4aee6a`. Linux clean install, TypeScript, all 507 tests and memory mirror pass. The existing raw-byte CSV guard failed because Linux checked out LF while its recorded hash is CRLF. Add an explicit CRLF checkout attribute for that one frozen CSV; neither its committed contents nor the integrity guard changes. Rerun Linux checks through the container stages.

CSV checkout repair published at `41d8e10`. Linux baseline and both Docker builds pass. Container sign-in, guest permissions, revocation and backup/restore pass; only the post-restart readiness check timed out while the app logged a successful second start. Refresh the smoke harness's ephemeral Docker port after restart and retain the last readiness error for diagnosis. Correct the host restore recipe to read SSH-owned input with a one-off root helper, then assign output ownership to the non-root app. Publish and rerun the final smoke check.

The final smoke rerun also matches the actual backup helper's read-only source/separate writable volume and reconfirms owner access plus 121 disposable fixture cities after restart. Workflow actions use their verified official Node-24 releases (`checkout` 7.0.1, `setup-node` 7.1.0), replacing deprecated Node-20 actions.

Final result: `e3e9045` passes the complete Linux workflow. Every original table's row hash matches the pre-work backup, and the independent restore matches the owner-provisioned package. All private inputs remain ignored. App handoff complete; public deployment is pending in Project Infinite Summer.

The remaining form audit has fixed the malformed profile-name save that cleared its draft and reported success.
Its regressions and Chrome verification pass.

**Working tree:** Main; ranked collection and final audit complete. Added cities, photos and batch audit files remain local application data; implementation fixes and milestone records are published per batch.

## New cities via subagents: ranked destinations, batch 1 — COMPLETE (11 October 2026)

- [x] Owner authorized the first ten cities from the ranked list: Orlando, Las Vegas, Cancún, Antalya, Miami, Macau, Pattaya, Honolulu, Punta Cana and Abu Dhabi. All are absent from the 328-city library. Current protected counts: the protected personal tables.
- [x] Reuse the prior exact v1.1 prompt/file-response/app-persistence method, one fresh GPT-6 Luna/max subagent per city. Search only for RBA FX; do not access provider keys or calibrate city prices. Macau uses canonical Macau/MOP/MO metadata. Existing United States/United States of America alias rows are retained; no same-name country duplicates were found.
- [x] Consistent SQLite backup at `C:\Dev\holiday-spend-db-backups\2026-10-11\travel-before-popular-10.db`, integrity `ok`; saved current protected row hashes and a local baseline copy for comparison. Exact prompts are in gitignored `.local/popular-10-2026-10-11`.
- [x] Geocoder preflight: nine cities resolve directly; Macau returns the spelling Macao. Public Macao/MO query confirms the city capital and a separate territory record. Added a country/feature-constrained alias and regression covering the city, territory and foreign-country cases; preserve stored Macau identity.
- [x] Nine cities saved with climate/photos. Abu Dhabi's first attempt failed closed on prompt equality: the app resolves to an existing UAE-labelled country row, whereas the prepared prompt used United Arab Emirates. Fixed prompt preparation to resolve the same existing country label and normalize whitespace; archived the rejected attempt unchanged and generated a fresh exact prompt for a new subagent response. Existing UAE/full-name country rows remain intact.
- [x] All ten reviewed and saved, library 328 -> 338, with twelve climate months and both licensed photo files. Orlando's differently titled photo was inspected. New Honolulu/Miami lodging and Antalya lodging exceed older US/Istanbul entries; seasonal, location and limited-hostel uncertainty is disclosed and differences are recorded without calibration.
- [x] Integrity `ok`; all original country/city/estimate/climate/photo rows and protected row hashes match the backup. All ten have active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, exact response anchors, matching estimate/history dates and 11 October cost/climate/photo timestamps. Latest FX observation is separately dated 9 October. No itinerary legs added.
- [x] TypeScript, production build, memory mirror and v1.1 guard pass. Full unit run: 72 files / 449 tests pass; two setup hooks timed out under load, then their isolated reruns pass all 17 tests (74 files / 466 tests overall). No test or timeout changes. Ready to commit/push before the next ten, as owner requested.

## New cities via subagents: ranked destinations, batch 2 — COMPLETE (11 October 2026)

- [x] Owner authorized moving to the next ten after committing batch 1. First milestone committed/pushed at `3e40c9f`.
- [x] All ten remain absent. Consistent backup `C:\Dev\holiday-spend-db-backups\2026-10-11\travel-before-popular-11-20.db` has integrity `ok`; protected counts are unchanged. Prompts and baseline are in gitignored `.local/popular-11-20-2026-10-11`. All ten resolve directly to their intended countries/cities; no geocoding change needed.
- [x] Added Chicago, Toronto, San Diego, Washington, D.C., Boston, Hurghada, Sharm El Sheikh, Palma, Playa del Carmen and Doha. Ten fresh GPT-6 Luna/max responses pass schema, FX and provenance review and save through the byte-identical app prompt path. Library 338 -> 348; every city has twelve climate months and both verified licensed photo files. Palma de Mallorca and Playa del Carmen municipality photo-title differences were visually reviewed.
- [x] Boston's USD320 room anchor, Toronto's USD205 and Palma's USD225 exceed older New York/Vancouver/Barcelona estimates after conversion. Egyptian resort rooms also exceed older Cairo. Seasonal/location uncertainty and Doha's limited hostels/licensed alcohol are disclosed; noted without calibration or adjustment.
- [x] Integrity `ok`; no duplicate country names. All original country/city/estimate/climate/photo records and protected row hashes match the second backup. All ten have matching city/history dates, exact response anchors, active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance and 11 October cost/climate/photo timestamps; FX observation remains 9 October. No new itinerary legs.
- [x] No implementation changes since the passing batch 1 baseline (TypeScript, build and 466 tests across full/isolated runs). Memory mirror, v1.1 guard and diff checks pass for closure. Completion recorded for commit/push; stop before rank 21.

## Ranked destinations — PROCESSED, ONE DEFERRED (11 October 2026)

- [x] Owner authorized continuing the whole ranked list, in batches of ten, committing and pushing each verified batch. The original queue is retained in gitignored `.local/ranked-destinations-200.json`.
- [x] Ranks 21–30: Rhodes, Puerto Vallarta, Cabo San Lucas, San Juan, Gold Coast, Sapporo, New Orleans, Funchal, Heraklion and Nassau. Library 348 -> 358. Backup `travel-before-popular-21-30.db`, integrity `ok`; exact files in `.local/popular-21-30-2026-10-11`. All ten have matching city/history dates, 11 October cost/climate/photo timestamps, active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, twelve climate months and both licensed photo files. Original library records and protected hashes unchanged. Gold Coast, Nassau, Rhodes city and San Juan photo titles visually checked.
- [x] Rhodes city/island ambiguity resolved with a country/region/feature constraint selecting the city; regression rejects the island and foreign matches. TypeScript, production build and all 74 files / 467 tests pass. Sapporo/Rhodes/Heraklion rooms exceed older Japanese/Athens entries; seasonal uncertainty is disclosed and noted without calibration. Memory mirror and v1.1 guard pass for publication.
- [x] Processed ranks 31–200 in batches of ten with consistent backups, exact prompts, response review, app persistence and date/photo/climate audits. Every completed batch was committed and pushed before starting the next. Across the full list, 199 cities were added; rank 37, Malé, remains deferred unsaved.

### Full ranked-list closure — COMPLETE WITH ONE DEFERRED (11 October 2026)

- All 200 queue entries accounted for across twenty batches. The original library grew from 328 to 527 cities; this continuation added 179 after the first twenty. No destination was regenerated or linked to an itinerary leg.
- Final audit compares every original country, city, estimate, climate and photo row with the consistent first-batch backup; all match. Protected tables also match their original hashes: the protected personal tables. Database integrity is `ok`, country names have no duplicates, and the canonical CSV hash is unchanged.
- All 199 additions retain their exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance. City/history timestamps match, costs/climate/photos are dated 11 October, and the actual RBA FX observation remains separately dated 9 October. Each has twelve climate months, a verified free licence/source and both photo files. Full audit retained in gitignored `.local/popular-191-200-2026-10-11/final-audit.json`.
- Negril's Commons file has a verified CC BY-SA 3.0 licence, but Commons omits a machine-readable artist. That field remains missing rather than inventing an author; the original Commons source link is retained. Existing Apia and Bali records have the same metadata limitation and are unchanged.
- Malé's rejected response and provenance remain archived unchanged. Its resort-price substitution was not imported, and no calibration or methodology expansion was undertaken.
- The latest implementation baseline passes TypeScript, production build and all 485 tests. Final documentation, memory and methodology checks accompany the last batch publication.

### Ranks 31–40 — COMPLETE (11 October 2026)

- Added Perth, Luxor, Antigua Guatemala, Taormina, Alicante, Benidorm, Bodrum, Göreme, Anaheim. Library 358 -> 367; consistent backup `travel-before-popular-31-40.db`, integrity `ok`; exact files in `.local/popular-31-40-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Malé deferred unsaved: its response substitutes licensed island-resort alcohol prices for unavailable city drinks; archived unchanged. Taormina and Bodrum retain low confidence for seasonal lodging; newer Turkish/Perth/Luxor room estimates exceed older Istanbul/Sydney/Cairo entries, recorded without calibration. Differently titled photos visually reviewed.
- No implementation change after the passing 467-test/build/TypeScript baseline; memory mirror, v1.1 guard and database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 41–50 — COMPLETE (11 October 2026)

- Added Paphos, Corfu Town, Naha, Panama City, Albufeira, Ibiza Town, Marbella, Alanya, Fethiye, Marmaris. Library 367 -> 377; consistent backup `travel-before-popular-41-50.db`, integrity `ok`; exact files in `.local/popular-41-50-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Corfu and Ibiza city photo-title differences visually checked. Ibiza Town and Panama City retain low confidence; seasonal resort/hostel uncertainty is disclosed. New Naha/Corfu/Albufeira room estimates exceed older Japanese/Athens/Lisbon entries, recorded without calibration. Public queue preflight identified fourteen spelling, city/island and region constraints; implemented with country checks, preserving requested identities and existing rows.
- TypeScript, production build, all 74 files / 481 tests, memory mirror and v1.1 guard pass. Completion recorded for commit/push before the next batch.

### Ranks 51–60 — COMPLETE (11 October 2026)

- Added Quebec City, Catania, Palermo, Positano, Sorrento, Turin, Verona, Wadi Musa, Johannesburg, San Antonio. Library 377 -> 387; consistent backup `travel-before-popular-51-60.db`, integrity `ok`; exact files in `.local/popular-51-60-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Photo-title differences visually reviewed. Positano and Wadi Musa retain low confidence for seasonal/scarce lodging and venue-dependent alcohol. New Quebec City and Wadi Musa room estimates exceed older Montreal/Amman entries; Positano exceeds Amalfi. Differences are disclosed and recorded without calibration.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 61–70 — COMPLETE (11 October 2026)

- Added San José, Malacca, Muscat, Faro, Charleston, Fort Lauderdale, Key West, Nashville, Philadelphia, Tampa. Library 387 -> 397; consistent backup `travel-before-popular-61-70.db`, integrity `ok`; exact files in `.local/popular-61-70-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Differently titled photos visually reviewed. Key West lodging reflects constrained island supply and seasonality; Muscat retains licensed-venue/hostel uncertainty. Faro lodging exceeds older Lisbon despite the regional comparison; recorded without calibration. Malé remains deferred, with the alcohol availability distinction corroborated by current UK government Maldives travel advice (https://www.gov.uk/foreign-travel-advice/maldives/safety-and-security); no city-price research.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 71–80 — COMPLETE (11 October 2026)

- Added Adelaide, Hobart, Nanjing, Sanya, Nadi, Kota Kinabalu, Christchurch, Rotorua, Wellington, Zermatt. Library 397 -> 407; consistent backup `travel-before-popular-71-80.db`, integrity `ok`; exact files in `.local/popular-71-80-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Zermatt is low confidence with a seasonal alpine-resort premium (three-star room USD450, about AUD645 versus Geneva AUD394). Kota Kinabalu (AUD93) and Sanya (AUD115) exceed older country entries; Nanjing (AUD129) exceeds older Shanghai despite its relative-city wording. These differences are retained without calibration. All photo article titles match the city names.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 81–90 — COMPLETE (11 October 2026)

- Added Oranjestad, Pisa, Fujikawaguchiko, Hakone, Nagasaki, Nagoya, Takayama, Yokohama, Coron, Puerto Princesa. Library 407 -> 417; consistent backup `travel-before-popular-81-90.db`, integrity `ok`; exact files in `.local/popular-81-90-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Oranjestad is low confidence because of seasonal resort demand and limited hostel inventory. Hakone and Fujikawaguchiko disclose resort lodging uncertainty. Yokohama (three-star AUD193 versus older Tokyo AUD155), Pisa (AUD201 versus older Florence AUD178) and Puerto Princesa (AUD75 versus older Manila AUD54/Cebu AUD47) exceed their stated relative-city comparisons; retained without calibration. Visually checked Takayama, Gifu (snowy city view) and Coron, Palawan (town and bay); both match the destinations.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 91–100 — COMPLETE (11 October 2026)

- Added Chamonix, Labuan Bajo, Como, Rimini, Kuching, Las Palmas de Gran Canaria, Santa Cruz de Tenerife, Ayutthaya, Hua Hin, Kuşadası. Library 417 -> 427; consistent backup `travel-before-popular-91-100.db`, integrity `ok`; exact files in `.local/popular-91-100-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- All ten are medium confidence. Labuan Bajo (three-star AUD122) exceeds older Bali/Lombok entries with a disclosed Komodo gateway premium; Chamonix (AUD358) exceeds Nice AUD258 with alpine seasonality. Las Palmas (AUD179) exceeds older Barcelona AUD155 despite its relative-city wording; Ayutthaya (AUD69) and Hua Hin (AUD97) exceed older Bangkok/Pattaya entries. Differences retained without calibration. Visually checked Las Palmas beach, Phra Nakhon Si Ayutthaya city ruins and Hua Hin district coastline; all match their destinations.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 101–110 — COMPLETE (11 October 2026)

- Added Hvar, Pula, Aqaba, Agadir, Casablanca, Chefchaouen, Essaouira, Tangier, Durban, İzmir. Library 427 -> 437; consistent backup `travel-before-popular-101-110.db`, integrity `ok`; exact files in `.local/popular-101-110-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- All ten are medium confidence. Casablanca and Chefchaouen disclose limited licensed alcohol venues; Aqaba discloses venue-dependent alcohol uncertainty. Hvar three-star AUD315 exceeds older Dubrovnik AUD171 with summer island demand disclosed; Izmir AUD150 exceeds older Istanbul AUD70 despite its relative-city wording, and Moroccan additions AUD93-109 exceed older Marrakech AUD62. Differences retained without calibration. Visually checked Hvar (town), showing the correct town and harbour.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 111–120 — COMPLETE (11 October 2026)

- Added Bridgetown, Varadero, Willemstad, Aswan, Cannes, Montego Bay, Negril, Ocho Rios, Hammamet, Tunis. Library 437 -> 447; consistent backup `travel-before-popular-111-120.db`, integrity `ok`; exact files in `.local/popular-111-120-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Archived the first Hammamet response unchanged because it explicitly substituted guesthouse equivalents for hostel anchors; a fresh exact-contract response passed. Archived the first Bridgetown response with stale 8 October FX; a fresh response fetched the verified 9 October observation. Aswan, Ocho Rios, Bridgetown and Varadero are low confidence because of licensed alcohol venues, limited hostel supply or volatile resort pricing. Varadero three-star AUD236 exceeds older Havana AUD85; Cannes AUD301 exceeds Nice AUD258. Differences retained without calibration. Visually checked Hammamet, Tunisia montage against the correct destination.
- No implementation changes after the passing TypeScript/build/481-test baseline; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 121–130 — COMPLETE (11 October 2026)

- Added Byron Bay, Trinidad, Guadalajara, Guanajuato, Mazatlán, Mérida, Puebla, San Miguel de Allende, San Miguel de Cozumel, Arusha. Library 447 -> 457; consistent backup `travel-before-popular-121-130.db`, integrity `ok`; exact files in `.local/popular-121-130-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Fixed Puebla geocoding before saving: exact-name matching chose a Baja California settlement; the constrained Puebla City/Puebla/PPLA alias now selects 19.04778,-98.20723. Added regression coverage and synced project memory. Trinidad is low confidence because of Cuban currency/supply uncertainty. Byron Bay three-star AUD337 has a disclosed tourism premium; Puebla AUD112 and Guadalajara AUD150 exceed older Mexico City AUD78 despite their comparison text. Differences retained without calibration. Visually checked Trinidad, Guanajuato, Merida and Puebla city photos; San Miguel de Allende uses a rural landscape from its municipality article, correctly identified as the surrounding municipality rather than a city-centre scene.
- TypeScript, production build, all 482 tests across 74 files, memory mirror, v1.1 guard and complete database audit pass. The sandbox test attempt could not start because temporary-file renames were denied; the unchanged suite passed outside that sandbox. Completion recorded for commit/push before the next batch.

### Ranks 131–140 — COMPLETE (11 October 2026)

- Added El Calafate, Puerto Iguazú, San Carlos de Bariloche, Ushuaia, Florianópolis, Foz do Iguaçu, Salvador, São Paulo, Mombasa, Victoria Falls. Library 457 -> 467; consistent backup `travel-before-popular-131-140.db`, integrity `ok`; exact files in `.local/popular-131-140-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Victoria Falls, Ushuaia and Puerto Iguazu are low confidence because of seasonal visitor markets or Argentine currency uncertainty. Patagonia three-star estimates AUD193-315 exceed older Buenos Aires AUD78 with remoteness and visitor demand disclosed; Brazilian additions AUD112-165 exceed older Rio AUD78. Mombasa AUD143 exceeds older Nairobi AUD70. Differences retained without calibration. Visually checked Bariloche cathedral, Salvador Bahia coastline and Victoria Falls Zimbabwe town street; all match their destinations.
- No implementation changes after the Puebla checkpoint passing TypeScript, production build and all 482 tests; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 141–150 — COMPLETE (11 October 2026)

- Added Recife, Puerto Natales, Huangshan, San Andrés, Santa Marta, Cuenca, Arequipa, Victoria, Montevideo, Punta del Este. Library 467 -> 477; consistent backup `travel-before-popular-141-150.db`, integrity `ok`; exact files in `.local/popular-141-150-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Fixed Huangshan geocoding before saving: exact-name matching selected a Yunnan settlement; the Huangshan City/Anhui/PPLA3 alias now selects 29.71139,118.3125. Added regression coverage and synced memory. Punta del Este and Victoria Seychelles are low confidence because of seasonal resort demand or scarce dorm supply/import costs. Puerto Natales three-star AUD229 reflects remote Patagonia demand; Santa Marta AUD107 exceeds older Cartagena AUD78 despite its relative-city wording, and San Andres AUD193 has a disclosed island premium. Differences retained without calibration. Visually checked Huangshan City historic street, San Andres town waterfront, Cuenca Ecuador montage and Victoria Seychelles clock tower; all match their destinations.
- TypeScript, production build, all 483 tests across 74 files, memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 151–160 — COMPLETE (11 October 2026)

- Added Aix-en-Provence, Annecy, Avignon, Toulouse, Düsseldorf, Frankfurt, Leipzig, Nuremberg, Grand Baie, Lausanne. Library 477 -> 487; consistent backup `travel-before-popular-151-160.db`, integrity `ok`; exact files in `.local/popular-151-160-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Fixed Frankfurt geocoding before saving: exact-name matching selected a Bavarian settlement; Frankfurt am Main/Hesse/PPLA3 now selects 50.11552,8.68417. Added regression coverage and synced memory. Grand Baie is low confidence because of scarce conventional hostel supply and imported drinks. Nuremberg AUD251 and Leipzig AUD189 exceed older Munich AUD171 despite their relative-city wording; Annecy AUD322 has a disclosed seasonal lake tourism premium. Differences retained without calibration. All photo article titles match the city names.
- TypeScript, production build, all 484 tests across 74 files, memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 161–170 — COMPLETE (11 October 2026)

- Added Bari, Cagliari, Lecce, Lucca, Bilbao, Cádiz, Córdoba, Toledo, Bern, Lugano. Library 487 -> 497; consistent backup `travel-before-popular-161-170.db`, integrity `ok`; exact files in `.local/popular-161-170-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- All ten are medium confidence, with seasonal lodging uncertainty disclosed. Bern and Lugano three-star AUD387/AUD365 sit near existing Swiss cities AUD337-394; Bilbao AUD236 reflects Basque visitor demand. Lucca AUD258 exceeds Pisa AUD201/Siena AUD222, and Cagliari AUD222 exceeds older Rome AUD171 despite its relative-city wording. Differences retained without calibration. Visually checked Cordoba Spain aerial view and Toledo Spain river-city panorama; both match the destinations.
- No implementation changes after the Frankfurt checkpoint passing TypeScript, production build and all 484 tests; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 171–180 — COMPLETE (11 October 2026)

- Added Port Douglas, Rovinj, Kos Town, Nafplio, Rethymno, La Spezia, Ohrid, Coimbra, Cluj-Napoca, Sibiu. Library 497 -> 507; consistent backup `travel-before-popular-171-180.db`, integrity `ok`; exact files in `.local/popular-171-180-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Port Douglas is low confidence because of seasonal resort demand and limited room inventory. Coimbra three-star AUD165 exceeds older Lisbon AUD140/Porto AUD124 despite its comparison text; Nafplio AUD189 exceeds older Athens AUD109, and Port Douglas AUD358 exceeds Cairns AUD171 with a resort premium disclosed. Differences retained without calibration. Visual inspection caught a Rethymno municipality map: settlement articles now rank ahead of same-named municipalities, with regression coverage. Refreshed all four stored municipality selections through the real collector in an isolated copy and compared all 507 stored picks; Paracas was unchanged and Playa del Carmen, San Miguel de Allende and Rethymno changed, all visually reviewed. Only the new Rethymno live row was refreshed, preserving every older image row. Its licensed city/fortress photo and Kos Town harbour photo both pass visual review.
- TypeScript, production build, all 485 tests across 74 files, memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 181–190 — COMPLETE (11 October 2026)

- Added Graz, Brno, Karlovy Vary, Cork, Killarney, Luxembourg City, Delft, Maastricht, Poznań, Zakopane. Library 507 -> 517; consistent backup `travel-before-popular-181-190.db`, integrity `ok`; exact files in `.local/popular-181-190-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- All ten are medium confidence with lodging seasonality and event uncertainty disclosed. Graz three-star AUD222 exceeds older Vienna AUD155, Brno AUD172 exceeds older Prague AUD109 and Poznan AUD132 exceeds older Krakow AUD85 despite relative-city wording; differences retained without calibration. Cork/Killarney AUD312/322 sit near Galway AUD330. Visually checked Cork city university quadrangle and Luxembourg City Greinskapell chapel. The latter comes through the Luxembourg article and Wikidata image, but the Commons file explicitly identifies Luxembourg City and the location check is 0.3km from the saved city point.
- No implementation changes after the photo-selection checkpoint passing TypeScript, production build and all 485 tests; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for commit/push before the next batch.

### Ranks 191–200 — COMPLETE (11 October 2026)

- Added Dahab, Ipoh, Atlanta, Austin, Denver, Palm Springs, Santa Fe, Savannah, Sedona, Livingstone. Library 517 -> 527; consistent backup `travel-before-popular-191-200.db`, integrity `ok`; exact files in `.local/popular-191-200-2026-10-11`.
- All additions have exact response anchors and active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance, matching city/history dates, 11 October cost/climate/photo timestamps, twelve climate months and both licensed photo files. All original library rows and protected hashes unchanged.
- Sedona and Santa Fe retain low confidence for seasonal lodging and limited registered-hostel supply. Savannah and Santa Fe rooms are about AUD330, above older New York City AUD310; Sedona is about AUD430. Ipoh is about AUD79 versus older Kuala Lumpur AUD54/Penang AUD47 despite its lower-relative-city wording; Dahab is about AUD93 versus older Cairo AUD54. Differences are recorded without calibration. All six differently titled photos were visually reviewed and match their destinations.
- No implementation changes after the photo-selection checkpoint passing TypeScript, production build and all 485 tests; memory mirror, v1.1 guard and complete database audit pass. Completion recorded for final commit/push; no further batch remains.

## README and screenshots for the bento UI — COMPLETE (10 October 2026)

- [x] Eight 1920×1080 screenshots in `docs/images/` from a fictional demo trip (19 legs around the Mediterranean, 267 generated expenses). The demo database was a `VACUUM INTO` copy with every personal table emptied and the library cut to the 121 shipped cities plus the trip's cities; it ran on its own dev server and build directory. The real database was only read.
- [x] README rewritten: corrected the city-cost description (the model estimates prices from its own knowledge and searches only for the exchange rate), added climate, photos, current destination and one-off costs, linked the methodology documents, and removed history-heavy asides.

## Dashboard current destination pace — COMPLETE (10 October 2026)

- [x] The Current destination card showed the leg's unspent budget divided by the days left. Expenses arrive by manual upload, so the leg usually has little or no logged spending and the figure was inflated (Mexico City: $4,013 over 4 days = $1,003/day while the last expense was 3 Oct). It now shows the leg's planned pace (planned ÷ days, $401/day), matching the Up next card. Type-check, lint and dashboard tests pass; checked on the live dashboard.

## Methodology documentation rewrite — COMPLETE (10 October 2026)

- [x] New `docs/product/city-cost-methodology.md` describes current behaviour (v1.1 steps, formulas, worked example, traveller scaling, limitations), with earlier methods in a closing section.
- [x] `docs/product/archive/methodology-v4.md` carries a `SUPERSEDED` banner; it stays in place because the v4 prompt is generated from its §9.1.
- [x] `transport-estimation.md` and `trip-climate.md` rewritten method-first; accuracy evidence moved to the end. `trip-climate.md` corrected to the daily trip chart with its low–high band.
- [x] `/estimates` page rewritten to match, adding transport, climate and a worked example. Corrects the transport override (per day, not separate) and documents missing-value fallbacks.
- [x] Pointers updated in `CLAUDE.md`/`AGENTS.md`, `docs/README.md` and `docs/dev/archive/README.md`.
- [x] `tsc`, build, full tests, `docs:check-memory` and `methodology:v1.1:check` pass; page checked in the browser.
- [x] `/estimates` redesigned in the bento style without collapsible sections: headline figures, three step tiles, tables for prices, formulas, scaling, the example and history. Header buttons removed (both pages are in the sidebar; Dataset is linked inline). Checked at desktop and phone width with no horizontal overflow.
- [x] "Earlier methods" expanded on the page and in `city-cost-methodology.md` §10: what each of v1, v3, v4, v5 and v6 tried and why it was not used, from `docs/dev/LOG.md`, `methodology-v4.md`, the prompt register and the archived v6.1 plan.

## New cities via subagents: Europe — COMPLETE (10 October 2026)

- [x] Owner authorized the 64-city handoff. Consistent SQLite backup at `C:\Dev\holiday-spend-db-backups\2026-10-10\travel-before-europe.db`; backup integrity `ok`, 264 cities and 66 legs.
- [x] Nice/Venice test batch reviewed and persisted with costs, twelve-month climate and verified photos. Library 264 -> 266. Itinerary, leg transports, saved plans and expenses match their pre-batch row hashes.
- [x] Stable batch files use gitignored `.local/europe`: Windows gives each sandbox invocation a different temporary directory, so the initially suggested temp location was not shared. Public climate/photo requests require network-enabled execution; both first-save fetch failures recovered on refresh.
- [x] Noted, not calibrated: Nice's US$180 and Venice's US$260 three-star room anchors sit above older French/Italian library entries; Venice's notes disclose the historic-centre and seasonal premium.
- [x] Owner requested date audit: all 53 earlier subagent cities already have matching city/estimate-history timestamps, and Nice/Venice record 10 October 2026. Climate collection and photo fetch timestamps are saved separately. RBA observation date is 9 October 2026; it is not the generation date. No backfill required for these batches; verify dates on every European addition.
- [x] Geocoder preflight identified four cases before saving them: Saranda/Sarandë, Tromso/Tromsø, San Sebastian/Donostia (the unqualified name selects an Asturias village), and Mykonos island versus town. Added constrained aliases; all 43 climate-provider regressions pass outside the sandbox. Other proposed cities resolve without changes.
- [x] First wave adds Lyon, Marseille, Bordeaux, Strasbourg, Milan, Naples, Bologna, Amalfi, Siena, Seville, Granada and Valencia. With Nice/Venice: 14 additions, library 278, all climate/photos and collection dates verified. Protected row hashes unchanged. New Italian lodging, especially Amalfi's seasonal resort estimate, remains higher than older entries; recorded without calibration.
- [x] Checkpoint baseline: TypeScript, production build, 74 unit files / 465 tests, memory mirror and v1.1 guard pass. Initial sandbox runs failed on filesystem permissions before tests/build could complete; network-enabled persistence and unsandboxed verification recovered without application workarounds.
- [x] Second wave: Malaga, San Sebastian, Lagos, Sintra, Hamburg, Cologne, Dresden, Heidelberg, Rotterdam, Utrecht, Brussels and Bruges. Library 290; all 26 additions have timestamps, twelve-month climate and photos, with protected row hashes unchanged. Lagos, Portugal, Málaga and San Sebastián photo-title differences inspected and confirmed. San Sebastian required fresh responses after a stale RBA observation and malformed provenance were rejected; no rejected estimate was saved.
- [x] Third wave: Ghent, Zurich, Lucerne, Interlaken, Geneva, Salzburg, Innsbruck, Hallstatt, Cesky Krumlov, Wroclaw, Thessaloniki and Chania. Library 302; all 38 additions pass provenance, date, climate and photo checks. Original city/estimate/climate/photo rows also match the backup. Český Krumlov and Wrocław photos inspected. Hallstatt has low confidence for scarce/seasonal lodging. New Austrian, Czech and Greek room estimates exceed older Vienna/Prague/Athens entries; noted without adjustment or calibration.
- [x] Fourth wave: Santorini, Mykonos, Zagreb, Zadar, Ljubljana, Bled, Kotor, Budva, Sarajevo, Mostar, Tirana and Saranda. Library 314; all 50 additions have valid provenance, today's estimate/climate/photo timestamps, twelve climate months and verified photos. Protected rows and original library records remain unchanged. Sarandë photo inspected and correct. Seasonal resort uncertainty is disclosed; newer Croatian room estimates exceed older Split/Dubrovnik entries, recorded without calibration. Final 14-city wave is generating.
- [x] Final wave: Dublin, Galway, Aarhus, Oslo, Bergen, Tromso, Gothenburg, Rovaniemi, Tallinn, Riga, Vilnius, Valletta, Bratislava and Plovdiv. Library 328; all 64 requested cities match distinct successful saves. Tromsø photo inspected. Rovaniemi retains low confidence for Christmas/winter lodging uncertainty; newer Plovdiv, Rovaniemi and Gothenburg room estimates exceed older Sofia, Helsinki and Stockholm entries, recorded without calibration.
- [x] Complete database audit: integrity `ok`, no duplicate country names, active v1.1/OpenAI/GPT-6 Luna (Codex subagent)/max provenance for all 64, twelve climate months and both photo files, no new itinerary legs. Estimate/history dates match; all estimate, climate and photo dates are 10 October 2026. The 9 October RBA observation remains separate. All 264 original city rows, 121 estimates, 119 climate rows and 264 photo rows match the backup; all the protected personal tables retain their original row hashes.
- [x] All 64 responses tabulated and validated before saving; photo-title differences inspected. Full baseline passes at implementation checkpoint `a132d8b` (465 tests); final memory mirror and v1.1 guard pass. Later European checkpoints change documentation and local application data only. Completion recorded for commit/push to main; unrelated concurrent edits excluded.

## European city batch preparation — COMPLETE (10 October 2026)

- [x] Read the current project memory, recent implementation evidence, Europe handoff, exact v1.1 prompt and batch persistence path.
- [x] Read-only database preflight: 264 cities, 70 countries, the personal tables. All 264 photo rows have status `ok`; no duplicate country names.
- [x] All 64 proposed cities across 28 countries are absent from the library. The example `C:\Dev\city-batches\europe` folder has no prompts or answers, and the specified pre-Europe backup does not yet exist.
- [x] All 28 countries resolve in canonical metadata. Memory mirror and deterministic v1.1 guard pass; the live CSV hash is unchanged. Full build/test verification remains part of batch completion, not this documentation-only preparation.
- [x] Preparation complete. No subagents, generation, provider calls or application-data writes in this preparation task. Next: backup with SQLite's backup API and check its integrity, generate exact prompts, then review and persist Nice/Venice before continuing in waves. Require saved climate and verified photos, retain 66 itinerary legs, and record discrepancies without calibration.

## Bento UI redesign — COMPLETE (merged to main 10 October 2026)

The owner compared four mockups and chose design D, "Bento": a white sidebar with a navy active item, white cards on
a grey-blue ground, and illustrated destination tiles. Designs A to C are discarded. Work happens on
`redesign/bento` in a separate worktree so it can run beside main (ports 3001 and 3000) for comparison before
anything merges. The redesign is presentation-only: no API, database or methodology changes.

City photos in the mockup are replaced by drawn scenes chosen deterministically from the city name, because the app
has no image source and paid data APIs are out of scope. The dashboard's destination tiles derive the current and
next leg from the existing burn-rate series; no new request or contract field is needed. Climate is not shown on
the dashboard because that data is only loaded by the planner.

- [x] Create the worktree and branch from main `db8777b`.
- [x] Bento theme tokens, Plus Jakarta Sans, and `font-sans` wired to the loaded font (it previously fell back to the
      system font).
- [x] Sidebar: logo mark, navy active item, Sign out at the foot.
- [x] Dashboard: headline and secondary stat tiles, current destination, up next and trip progress tiles; leg
      derivation unit-tested.
- [x] Owner reviewed the dashboard beside main and asked to proceed. Leg lengths on the dashboard are labelled in
      days (the burn series has one point per calendar day), and an over-plan leg reports its overspend.
- [x] Planner: trip banner, trip summary and by-country cards above a numbered leg timeline. The pinned summary
      sidebar is removed, and the fixed header now clears the 240px sidebar.
- [x] Collapsible leg cards. The active leg starts open; a leg added after load opens (an imported plan does not);
      Expand all / Collapse all. Bodies are hidden rather than unmounted so drafts survive, and a card with
      unsaved, saving or failed edits cannot be collapsed.
- [x] Form controls, dialogs and active tabs fill with card white instead of the grey-blue page background.
- [x] Playwright planner tests expand cards before using their fields; the pinned-sidebar test is replaced by a
      layout and collapse test.
- [x] Hero row stacks the trip summary beside the banner below 2xl so it is not squeezed at 1280px; the
      by-country list uses two or three columns when full width. Planner at 375px has no horizontal overflow.

Evidence (9 October 2026), dev server on an isolated database copy, one worker: 35 of 39 planner, dashboard,
climate, smoke and provider tests pass. The remaining failures are `initial-data` "returning to the planner…"
and both `planner-read-failures` tests (mocked client-navigation reads) plus the popover test, which is fixed by
opening the last card first. The same `initial-data` and `planner-read-failures` tests also fail on unmodified
main in this environment (5 failed, 1 passed), so they are not caused by the redesign.

Follow-up: the fixed planner header takes about half of a phone screen. That predates the redesign.

- [x] Remaining routes (Expenses, Quick Add, Import, Tags, Dataset, Settings, Account, Methodology, Compare) use
      the shared PageHeader/PageTitle, card, badge and button styles. Only the most specific nav entry is active.
- [x] Refinement round: page-header actions are 40px (the planner size), in-card and toolbar actions 36px, row
      icon actions 32px with 16px icons. Links styled as buttons use `asChild` instead of nesting a button inside
      a link, so Settings' exports are links (test updated). Methodology sections use an aligned chevron.
      No route overflows horizontally at 390px once charts settle.

Evidence (9 October 2026), isolated QA server: expense, tag, settings-export, Wise, fixed-cost, comparison,
mobile-layout, dataset and city-cost-editor tests pass (36 passed, 2 skipped). `expense-tag-assignment` failed
once and passed on rerun: after `page.reload()` it can click the server-rendered Manage tags button before
hydration. The same race explains the login PIN being cleared when typed during the first dev compile.

- [x] Dashboard polish: no redundant view badges, soft status pills, signed differences, compact quick links,
      table aligned to card padding. Edge country labels on the cumulative chart grow inward, fixing a 14px
      overflow at phone width.
- [x] Planner header: the Travellers control is a labelled 40px select in line with the buttons, and content
      shares the header's left edge (it previously doubled the layout padding).

QA note: the isolated QA copy accumulates "Agra" legs when a test's cleanup times out, which retargets tests that
use `.last()`. Reset or prune the copy between runs. On the dev server `planner-zero-overrides` needs about 33 s
(default timeout 30 s), and `planner-edit-failures` "rapid inline edits" sees Save Plan re-enable just after its
5 s wait; the failure snapshot shows it enabled. Both are dev-server timing, not regressions.

### Owner fix round (10 October 2026)

- [x] Planner: clicking a leg card's summary row toggles it; the chevron remains the keyboard control.
- [x] Trip climate: date-scaled chart. Each stay holds its month's mean for the days stayed, with the average daily
      low–high band (previously collected but not shown), rainfall area, alternating stay shading and a Today marker.
- [x] Dashboard: Up next mirrors Current destination at equal width.
- [x] Travel-themed loader (plane on a dashed route between pins) in every page loading state.
- [x] Cumulative chart: the "leg still planned" legend entry appears only when that series has data.
- [x] Logo cycles mountains, beach, plains and city scenes (24 s, CSS only; static with reduced motion).
- [x] Dataset: both tables scroll through every row in a viewport-height area. This supersedes the 25/20-row paging
      bound from the performance phase, at the owner's request.
- [x] City images: free Wikipedia/Commons method tested (38/40 on a broad sample) and documented in
      `docs/product/city-images.md`; integration (table, batch fetch, credit caption) awaits the owner's go-ahead.

### Owner fix round 3 (10 October 2026)

- [x] Dashboard current destination follows the in-progress leg (otherwise the leg containing today).
- [x] Expenses: one scroll area with infinite loading, no paging; Quick Add is a dialog inside Expenses.
- [x] Sidebar: Tags and Quick Add removed (both reached from Expenses).
- [x] Fixed costs: 0 rows in the owner's database and 0 of 72 saved plans use them; retired from the UI, data model
      kept. Plan header no longer shows them.
- [x] Dashboard comparison: per-day excludes intercity transport; one scroll area with Countries/Cities toggle and search.
- [x] Trip climate: daily points so hover works on any date; labelled axes.
- [x] Cumulative spend chart: Today line, omitted when today is outside the plotted dates.
- [x] Logo scenes redrawn after two rounds of rendered candidates (layered range, sunset palm, fields, dusk skyline).
- [x] City images: `src/lib/city-image-lookup.ts` (deterministic, no key, no LLM) with offline tests; live check
      `scripts/check-city-image-lookup.ts` found verified free images for 23/24 cities outside the library. The miss
      (Tottori) fails at geocoding, not image lookup. A small-LLM title fallback is described, not built.

### City photos integrated (10 October 2026)

- [x] `city_images` table and `city-image-service.ts`: coordinates from saved climate or the same geocoding,
      Wikimedia lookup, 1280/500px downloads beside the database, identity-checked rows, recorded misses.
- [x] New cities collect a photo after climate (manual add and every generation path); failure never blocks the save.
      Deleting a city removes its files.
- [x] Display: dashboard destination cards, planner banner and leg cards, with credit; scene fallback. Metadata rides
      on existing server data, files served from `/city-images` outside `/api`.
- [x] Batch: 207/211 cities after fixing four matching defects found by audit (non-primary article coordinates,
      title-prefix landmarks, event articles, equal-title ties) and adding a Wikidata-country check for places the
      geocoder cannot place.
- [x] Querétaro climate was for a village in Chiapas; explicit point added and stale records recollect.
- [x] Live new-city check on the QA database: Hobart and Koh Phangan saved with climate and photo, shown in the planner.
- [x] Remaining four (10 October 2026): Banatayan (geocoding alias), Cotopaxi (park point; the only populated
      "Cotopaxi" is 150 km away), Zanzibar (next matching article), Tomo (OSM point, containing commune). 211/211.
- [x] Login on a dev server: inputs adopt text typed before hydration; `npm run dev` trusts the request host so
      sign-in redirects to the serving port, not the `.env.local` one.
- [x] Owner approved the redesign; `main` fast-forwarded to `redesign/bento` (10 October 2026).
- [x] Owner chose the bento worktree database for main: it carries the edits made while using the redesign
      (Mexico City current, 385 nights) and all 211 city photos. Main's previous database is backed up, outside the
      repository, at `C:\Dev\holiday-spend-db-backups\2026-10-10\travel-main-before-bento-merge.db`
      (integrity checked). Photos copied to `data/city-images/` (422 files), so no recollection was needed.
- [x] Baseline on main: typecheck, 459 unit tests (snapshot-import file timed out once under load, passes alone),
      docs memory check, methodology check, production build.
- [x] Worktree `C:\Dev\holiday-spend-bento` removed after the merge.

## New cities via subagents: Nepal and UK — COMPLETE (10 October 2026)

- [x] Owner asked for Nepal, then the UK, then Europe, and then said to stop after Nepal and the UK. The 64 European
      prompts were written but never sent to subagents; nothing European was added.
- [x] Removed an empty duplicate "United Kingdom" country row (`uk`, not a canonical id); new UK cities would have
      landed there instead of beside London and Edinburgh. An April 2026 saved-plan snapshot still names `uk`;
      comparisons group by the snapshot's own id and name, so it is unaffected.
- [x] 17 added: Nepal (Bhaktapur, Sauraha, Lumbini, Nagarkot, Bandipur) and UK (Manchester, Liverpool, Glasgow, Bath,
      York, Oxford, Cambridge, Brighton, Bristol, Inverness, Belfast, Cardiff). All have climate and a photo; library
      247 -> 264; itinerary unchanged at 66 legs.
- [x] Fixes: Bandipur and Bhaktapur constrained to their districts, Sauraha given its Chitwan point; photo search
      retries with the place name alone when the country drowns it (York). Full photo refresh: 264/264, two picks
      changed (York found; Bath now its own article).
- [x] Noted, not calibrated: new UK 3-star anchors (US$166-240) sit above the older London entry.
- [x] Europe (64 cities) handed off to a Codex agent with GPT 6 Luna Max subagents and completed in the dated section above:
      `docs/dev/handoffs/add-cities-europe.md`. The batch script now takes `--provider` and `--agent` so the
      provenance names the model and runner correctly.

## New cities via subagents — COMPLETE (10 October 2026)

- [x] Owner asked for popular cities in China, Taiwan, India and Sri Lanka, added as a user would, to the library
      only, with Haiku 5.5 (max effort) subagents in place of the provider API.
- [x] `scripts/add-cities-from-agent-responses.ts` and `setExternalJsonPromptRunner`: the exact v1.1 prompt, persisted
      through `resolveOrCreatePlannerCity`, so validation, formulas, climate and photo are the app's.
- [x] Test batch (Chongqing, Hangzhou), then 34 more in waves: 12 China, 5 Taiwan, 12 India, 7 Sri Lanka. All 36
      saved with climate and a verified photo; every RBA observation is 2026-10-09 (0.6979 USD per AUD) from fetched
      rba.gov.au pages. Library 211 -> 247 cities; itinerary unchanged at 66 legs.
- [x] Geocoding fixes found on the way: Suzhou (two prefecture seats; Jiangsu), Pingyao ("Pingyao County"),
      Kaohsiung ("Kaohsiung City"), Kenting (not in the geocoder; OpenStreetMap point).
- [x] Noted, not calibrated: new Taiwanese 3-star anchors (US$95-115) sit above the April 2026 Taipei entry.
      Pushkar is a dry town; its drink anchors are a disclosed hypothetical basis.

## Clean up older merged branches — COMPLETE (3 October 2026)

The owner explicitly authorizes deletion of `feat/trip-climate`, `feat/app-performance`,
`fix/city-generation-model-discovery` and `fix/shared-keys-city-picker`, while keeping the research branch
and archive tag. Fresh main contains all four branch tips; no worktree uses them. Atomic remote deletion
checks their verified tips, then normal merged local-branch deletion succeeds. Local and remote inventories
now contain only main and `feat/city-cost-methodology-v6` (`93d73d3`). The archive tag's object remains
`cfe5694dd02147ce4cceadce690ed429a318d1fd` locally and remotely. Generated artifacts, databases and credentials
are outside this cleanup.

## Publish completed feature QA to main — COMPLETE (3 October 2026)

The owner requests commit, push, merge to main and PR cleanup. The starting tree is clean at `13bcec0`;
GitHub has no existing PR for this branch, and refreshed origin/main is an ancestor. Publication checkpoint
`9a4c53a` is committed and pushed. PR #13 is created, attached, verified CLEAN/MERGEABLE at that exact head,
and merged as `bffc6e0`, preserving the individual fix commits. GitHub reports MERGED; its remote feature
branch is deleted, local main is fast-forwarded, and the fully merged local feature branch is deleted.
The merged application/test tree matches the verified branch. Final baseline and coverage exclusions remain
unchanged; publication and closure checkpoints change documentation only.

- [x] Inspect the working tree, refreshed main and existing PRs.
- [x] Commit/push the publication checkpoint and create/attach the PR.
- [x] Verify merge readiness and merge to main.
- [x] Remove the merged feature branches and verify synchronized main.

## Manual miscellaneous planner expenses — COMPLETE (3 October 2026)

Every planner card can add, edit and remove manual miscellaneous expenses with a description and AUD amount.
Each amount is a one-off total for that leg and the whole group. Planner/dashboard budgets, saved plans,
export/import and comparison totals include them. Invalid amounts and rejected saves retain drafts with
validation and Retry/Discard. Existing databases gain an empty JSON array; old snapshots default to no entries.

Verification: TypeScript, production builds, 70 unit files / 402 tests, memory mirror and v1.1 guard pass.
The first affected browser run passes 15 of 16 checks; the existing zero-override case exhausts its 30-second
deadline during repeated fills. Its unchanged rerun plus authentication and both new miscellaneous checks pass
on the final isolated production build (4 checks, 57.8 seconds). Mobile visual inspection confirms contained
fields and removal buttons at 390 px. A shared server restart required the final build and tests to use the
ignored `.local/miscellaneous-build` copy and separate database at port 3104. All writes target QA copies.
The credential-label audit is verified and pushed as `892f802`.

## Comprehensive Chrome feature testing — COMPLETE with documented exclusions

F29: unrelated CSV headers produce an enabled blank zero-value candidate in Chrome. Thirteen new validation
cases and the old-build browser regression reproduce unsupported headers, malformed structure and invalid row
fields. Required header aliases, complete numeric values, IDs, calendar dates and currency codes now validate
before conversion or writes. Any invalid file rejects the whole batch with HTTP 400 and file/row guidance.
Supported compact/history/balance exports, refunds, actual zeros and valid empty exports remain supported.
All 33 focused tests, TypeScript, isolated production build, all 70 unit files / 419 tests, memory and v1.1 guard
pass. Chrome verifies unrelated/empty-file errors, February 30 rejection, disabled import for valid empty output,
and corrected-file retry with duplicate detection. The complete sweep passes 103/107 in 9.4 minutes; both new
CSV cases pass. The four failures involve saved-plan empty state, zero overrides, credential climate readiness,
and a Settings baseline captured before its label hydrates. Both empty/chart states are present in failure
snapshots; the zero-override test begins reload with less than one second left before its overall deadline.
All ten checks in those four files pass unchanged on rerun (57.2 seconds). The verified leftover zero fixture
1165 is removed from the QA copy; no expenses reference it. A separate test-only correction waits for the populated,
enabled traveller control before recording its baseline. All five Settings/auth checks pass in 14.0 seconds;
TypeScript passes. App behavior and deadlines are unchanged. Failed traces remain under `.local/feature-qa/f29-full-results`.

Final approved existing-city refresh: Chrome generates Canberra with OpenAI `gpt-6-luna` / High. Estimate 69 is
active; prior estimate 68 remains inactive history. The UI and read-only QA database confirm ten USD and ten AUD
anchors, v1.1, preserved formulas, and the RBA observation dated 2 October 2026, inverted to 1.442377 AUD per USD.
The fictional Sydney/Melbourne itinerary stays at two legs; its two imported expenses remain $65. Reveal stays off
and the key remains available after success. No key value is read, copied or cleared; no new entry is needed.

F28: Chrome and the old-build regression confirm unassociated provider-key labels and an unnamed existing-city
Show API key switch. Five forms now associate labels with unique input IDs; the switch label also toggles it.
Chrome verifies the existing editor and missing-city import field. TypeScript, isolated production build, all 402
unit tests, memory and v1.1 guard pass. The first affected browser run passes 20/21; the credential case reaches its
five-second climate-readiness assertion before the large itinerary renders. Both credential cases and auth pass
unchanged on rerun (3 checks, 39.8 seconds). The first unit run has a snapshot setup timeout; all 70 files pass on
the unchanged rerun. An initial browser auth run is corrected by enabling email/password on the dedicated server.
Production verification uses `.local/feature-qa/f28-build` at port 3102 to avoid shared build locks.

Import follow-through: the owner enables extension file-URL access. Chrome restores the fictional two-leg JSON
plan ($3,412), rejects invalid legs without replacing it, and cancels missing-city resolution without changes.
Two Wise CSV files import $25 Shopping and $40 Activities, with category edits preserved. Re-parsing finds two
duplicates, and changing files clears the preview. An unrelated CSV is incorrectly offered as one blank zero-value
transaction (F29); it is not confirmed. Live bulk transport previously applied $270 and $440 flight rows, replacing
the prior $240 train without duplication, for $6,054 before JSON restoration. Existing-city refresh is now verified
above; the original generation and all earlier history are retained.

Owner approval follow-through: a separate `provider-qa@example.test` account in the isolated QA copy has Sydney
and Melbourne, three nights each, on invented 1–7 December 2026 dates and no notes. The Canberra new-city form is
prepared in Chrome for three nights, OpenAI, key saving off. The owner enters an OpenAI key directly in the UI;
keyed discovery lists 78 models, and live Canberra generation succeeds with a three-night leg and climate. The
fictional plan now has three legs, nine nights and $5,344 total. Single Sydney–Melbourne estimation is running.
No credential is read or copied. The current page is retained because unsaved keys do not survive a reload.
The saved Canberra estimate is v1.1 / OpenAI `gpt-6-luna` / `max`, with the preserved formula version and RBA
observation dated 2 October 2026. The server records deterministic inversion of USD per AUD to AUD per USD.

Provider session checkpoint: all 101 production checks pass in 6.6 minutes. A new dummy-key regression plus auth
setup pass in 15.2 seconds: a fresh isolated browser profile retains the unsaved key through real existing-city
save, bulk dialog changes and client navigation to Dataset, then drops it on full reload. Discovery is intercepted
and no fixture value reaches a provider; the created QA leg is cleaned up. The owner reports repeated clearing in
the active Chrome session. That report is not reproduced by the fresh-profile case; the extra audit tab is closed,
the current live page is retained and another entry is requested only if its key actually becomes unavailable.
Single transport returns four explicitly labelled fallback estimates after a provider TPM 429; applying the $240
train option raises the fictional total to $5,584. A two-leg bulk run at High effort is in progress with the current
key. File-URL permission is requested for the prepared synthetic CSV/JSON attachments.

F27 `611e0e2` is pushed: Chrome confirms HTTP 201 `{data:{}}` closes the new-city form and reports an added Sydney leg although no leg
was saved. Inputs also remain editable while the request is pending. The three new production regressions fail
against the F26 build. City acknowledgements now require valid identity and consistent creation flags; planner
responses must also confirm a leg with the requested city and nights. Failed confirmation retains the draft with
an error, and pending submissions lock inputs and guard duplicate requests. Chrome verifies locking, retained
Sydney / Australia / two nights, a visible error and no false success. Narrow dialog and advanced controls remain
contained. TypeScript, build, 69 unit files / 398 tests, memory and v1.1 guard pass. The first affected run passes
21 of 22 checks; the transport-picker trace shows a completed click before client readiness and no opened dialog.
That test now waits for the client-rendered climate image. All 22 affected checks pass in 1.6 minutes without
changing app code or deadlines for the test correction, which is published separately as `3188b1c`.
All injected responses target only the isolated local app and save no rows.

F26 `c12d8d9` is pushed: Chrome confirms the new-city flow turns 3.5 nights into a saved three-night existing-city leg. The test leg is
removed and the original fictional two-leg route restored. Whole-number validation now uses the original number
rather than parseInt, rejects unsafe values and retains invalid input with an associated message. The old-build
regression fails. Chrome verifies the retained 3.5 draft and disabled submission on the final build. TypeScript,
production build, all 69 unit files / 398 tests, memory and v1.1 guard pass; thirteen affected production checks
pass, including invalid-input blocking without a request and an exact two-night reuse/save/reload.
The prepared provider form still has no disposable credential; no live call is submitted.

Local checkpoint: all 96 production browser checks pass in 4.1 minutes, alongside TypeScript, production build,
all 69 Vitest files / 398 tests, memory mirror and v1.1 guard. Chrome reload confirms the restored QA settings:
two travellers, 64,000 tokens, 600 seconds and no fixed costs. The report records twenty-five separate fixes and
distinguishes Chrome interaction from production regression coverage. Remaining file/provider/credential workflows
cannot be claimed complete while their pending access and user actions are unresolved.

Twenty-fifth fix `a1f8370` is pushed: provider timeout displays preserve exact milliseconds through save, refresh and reload. Inputs use
millisecond steps. Conversion removes only binary floating-point remainders that round-trip exactly; unsupported
fractional milliseconds remain rejected. Nonfinite values cannot become null/default resets during serialization.
Chrome verifies 90.5 and 16.001 seconds after reload and restored defaults. The old-build reproduction confirms
90,500 ms saved but 91 seconds displayed. The new production regression plus auth setup pass for six valid values,
full/client reads, sub-millisecond rejection and reset. TypeScript, build, all 398 unit tests, memory and v1.1 guard
pass. The first complete production sweep passes 94 of 96 checks. Trace inspection identifies two test races:
the failed server Dataset read retries after hydration and recovers before the test clicks Retry, and the planner
test clicks a server-rendered move control before client readiness. The tests now hold the dataset's automatic
retry at 503 until explicit recovery and wait for the client-rendered climate chart before moving. All seven
affected file/auth checks pass. The complete 96-check rerun passes in 4.1 minutes. These are separate test changes.

Twenty-fourth fix `dd9849f` is pushed: profile-name acknowledgements must confirm the requested trimmed name or explicit clearing.
Failed saves retain drafts with a saved-name label and an error; pending submissions lock input and prevent
duplicates, and editing clears stale status. Long saved names wrap on narrow screens. Chrome verifies malformed
response retention, pending locking, retry/reload and restoration to Local Dev. Two new production regressions
plus authentication setup pass for HTTP/network/unreadable/missing/invalid/wrong-name failures, trimmed/blank/
200-character names, pending submissions and 390 px containment. TypeScript, build, all 398 unit tests, memory
and v1.1 guard pass. Password inputs remain untouched.

Twenty-third fix `0c98b21` is pushed: comparison list failures retain plans/selections with Retry and initial failures show unavailable
counts. Calculation errors are visible in selector mode; validated complete results replace prior comparisons,
and obsolete responses are ignored. The API rejects duplicate, malformed or partially missing/unowned IDs.
Chrome verifies initial unavailable counts, selection retention, visible calculation errors and both Retry controls.
All thirteen relevant production checks pass on the final build, including five new regressions. The first run's
mobile check exceeds its shared thirty-second deadline while navigating to Dataset after comparison/planner pass;
the isolated rerun and final thirteen-check run pass without changing that test. TypeScript, build, all 398 unit
tests, memory and v1.1 guard pass. The profile-name defect is reproduced with no persistent fixture change.

Twenty-second fix `3634b57` is pushed: provider-limit acknowledgements must confirm the requested values before success. Failed saves
and resets retain input and the exact operation for Retry; newer edits replace the retry. Pending saves lock inputs
and other Settings writes, and old success messages clear on editing/submission. Chrome verifies malformed 200
retention, pending locking, successful Retry/reload and Reset/default restoration. All seventeen relevant production
browser checks pass, including three new regressions. TypeScript, build, all 398 unit tests, memory and v1.1 guard
pass. The first unit run's snapshot-import setup exceeded ten seconds; the complete rerun passes all 69 files.

Twenty-first fix `ade8003` is pushed: traveller selections remain labelled drafts until a validated acknowledgement or reread confirms
the saved count. Failed saves offer Retry/Discard; pending saves lock the selector and dependent cost actions.
Chrome verifies held writes, rejected save/read retention, both Retry controls, five travellers persisting after
reload and restoration to two. Four new production regressions plus ten related checks pass. TypeScript, build,
all 398 unit tests, memory mirror and v1.1 guard pass. Chrome's transient request-header policy failure recovered
on one retry; page reading and interaction were verified without changing integration settings.

Twentieth fix `527db84` is pushed: Settings read failures retain costs/settings with a stale label and Retry. Initial failures
show unavailable traveller/provider values and totals. All four required responses are validated before replacement,
obsolete reads are ignored and retry retains unsaved provider-limit drafts. Dependent actions wait for valid reads.
Chrome verifies the retained $25 fixture, draft 33,333 tokens / 420 seconds surviving Retry, initial unavailable values
and recovery to saved 64,000 / 600 seconds / two travellers. The suspended QA table is restored and the fixture removed.
The production reproduction fails against the prior build. Ten relevant browser checks pass, including four new read
regressions plus fixed-cost/provider-limit workflows and auth setup. TypeScript, build, all 398 unit tests, memory
mirror and v1.1 guard pass. The full 81-check production sweep passes in 4.1 minutes, including imports, comparisons,
climate, transport, exports and all thirteen new read regressions.

Nineteenth fix `e37bda0` is pushed: dataset read failures retain library/history together with a stale label and
Retry. Initial failures expose unavailable counts/rows; provenance failures have a separate Retry. HTTP/JSON/schema,
cost and cross-response checks precede updates. Retries retain city drafts, and successful writes are not reported as
failed when refresh fails. Chrome verifies retained 210 cities / 71 countries / 67 history records, initial unavailable
counts and provenance error/Retry. The production reproduction fails before the fix. Ten relevant browser checks,
including five new regressions, city editor, initial SSR/navigation and auth setup, pass. TypeScript, build, all 398
unit tests, memory mirror and v1.1 guard pass; the copy-only table suspension is restored.

Eighteenth fix `b40b150` is pushed: dashboard read failures retain prior figures with a stale warning and Retry;
initial failures show unavailable totals/charts. Complete validated responses replace the view together, valid empty
trips are distinct, and the first client navigation refreshes while full loads skip duplicate reads. All four new
production regressions fail against the prior build and pass after the fix, plus auth setup. Chrome verifies both
failure states and Retry recovery. TypeScript, production build, all 398 unit tests, memory mirror and v1.1 guard pass.

Seventeenth fix: inline edit failures retain drafts with Retry/Discard. Per-leg writes are serialized/coalesced; cards
preview drafts while trip totals use confirmed data. Plan save/export/replacement/order/estimates wait for edits to
settle. Chrome verifies fifteen nights retained after a rejected save, unchanged aggregate totals, Retry/reload and
restoration to fourteen. The production reproduction fails before the fix; three tests plus auth setup pass for
failed edits, unrelated refresh preservation, automatic-order failure, retry/discard, rapid last-value persistence
and rejected transport rows. All 69 unit files / 398 tests, TypeScript, build, memory and v1.1 guard pass. The complete
production browser suite passes all 68 checks in 3.7 minutes, including imports, comparisons, climate and transport.

Sixteenth fix: rejected planner reads retain all loaded data with a stale label and Retry. Required lists/settings are
validated before replacement, obsolete reads are ignored, and saved-plan reads expose failure/retry. Snapshot saves
and ordering are disabled while data is loading or stale. Chrome verifies retained 65 legs / $112,690 after a controlled
503, followed by successful Retry. The production reproduction fails before the fix; nine relevant tests including
auth setup pass afterward, covering malformed/network/HTTP/setting/list failures, valid empty data, initial SSR,
Add Leg and ordering. TypeScript, build, all 394 unit tests, memory and v1.1 guard pass.

Fifteenth fix: failed Add Leg saves retain the selected city and nights with a visible error and retry. Pending additions
lock the form, and fractional/zero/negative nights are blocked. Chrome verifies a held POST, disabled controls, retained
Amsterdam/nine-night draft and rejected-save error. The new production regression fails before the fix; two tests plus auth
setup pass after it for HTTP/network/unreadable failures, success/reload, validation and pending submission. TypeScript,
build, 68 unit files / 394 tests, memory mirror and v1.1 guard pass. Each fix remains a separate commit.

First fix committed and pushed as `1eab5ed`: Quick Add now converts new expenses to AUD, exposes failed saves, retains rejected input,
and prevents duplicate success submissions. Chrome verifies 25 USD → $36.03 AUD and error/retry; TypeScript,
production build, 383 Vitest tests, memory mirror, v1.1 guard and three new browser regressions plus auth setup pass.
The 37 existing production browser checks also pass. Coverage/findings: `docs/dev/feature-qa-2026-10-02.md`.
Next fixes: rejected fixed-cost forms and zero request-limit validation, each committed separately.
Second fix committed and pushed as `78967e3`: fixed-cost failures retain input, paid/delete failures expose errors, invalid amounts are
blocked and controls have accessible labels. Chrome verifies a controlled database rejection, successful retry,
paid status after reload and fixture deletion. TypeScript, build, 383 unit tests and three new browser regressions
plus auth setup pass. Zero request-limit validation is next.
Third fix committed and pushed as `5f3e1f4`: zero request limits now fail validation rather than resetting an override; blanks retain
the documented reset behavior. Chrome verifies error/draft retention, valid save/reload and reset. TypeScript,
production build, 383 unit tests and two new production browser regressions plus auth setup pass.
Next action: continue the feature inventory, reproduce preview category persistence, and resume interactive CSV
uploads if the extension permission is enabled. Wider planner/dataset/expense/tag/account/mobile coverage remains.
Fourth fix committed and pushed as `a3ed1ce`: confirmed Wise imports now preserve preview category changes and reject unsupported,
duplicate or out-of-file overrides before writes. Changing files clears the stale preview. The production regression
fails before the fix (Food saved instead of Shopping) and passes after it, including duplicate reparse. TypeScript,
build, 387 unit tests and two new browser regressions plus auth setup pass. Interactive Chrome file uploads remain
blocked on the extension permission; other Chrome checks continue.
All 47 production Playwright checks pass. Fifth fix committed and pushed as `86ccea1`: zero planner overrides remain visible and
override labels are associated with their fields. Chrome verifies the saved zero after reload. A production
regression fails before the fix and passes after it, covering all five fields, reload, clearing to automatic costs,
and independent one-off transport totals. TypeScript, build, 387 unit tests, memory check and v1.1 guard pass.
Next action: continue planner dates/reordering/climate, expense operations, tags and remaining library/account/mobile controls.
Sixth fix committed and pushed as `656a24b`: rejected expense mutations retain drafts/selections and expose errors. Read failures
label the last loaded results with Retry. Chrome verifies a controlled rejection, retained draft, successful retry
and category/merchant/subcategory/assignment edits. TypeScript, build, 387 unit tests and three new production
browser regressions plus auth setup pass. Remaining route/control coverage continues.
Seventh fix committed and pushed as `617c06a`: tag CRUD/read failures expose errors and retain drafts/selections; duplicate names
return 409 with guidance; selected title refreshes after rename. Chrome verifies duplicate retention and rename.
TypeScript, build, 387 unit tests and three production browser regressions plus auth setup pass. Overlapping unit
and browser suites caused two setup-hook timeouts; an isolated unit rerun passes all tests. Remaining coverage continues.
Eighth fix committed and pushed as `9c9ade6`: tag counts/lists omit deleted expenses and totals follow the tracker's AUD helper and
exclude excluded spend. Loading/failed totals are labelled rather than showing zero. Chrome verifies a deleted
45 AUD fixture disappears from its tag. A production regression fails before the fix (excluded spend counted),
then passes through exclude/include/delete and empty-state checks. TypeScript, build, 387 unit tests, memory/guard
and all four tag browser regressions plus auth setup pass. Continue remaining saved-plan/dataset/account/mobile controls.
Ninth fix committed and pushed as `461a943`: Chrome reproduces narrow-screen page overflow, including a 1,152 px comparison layout.
The production regression fails before the fix at 390 px and passes after it across Compare, Planner, Dataset,
Expenses and Settings. The main flex item shrinks; planner controls and leg summaries wrap; mobile navigation
fits Sign out. Chrome verifies corrected planner/comparison widths. TypeScript, build, 387 unit tests, memory
and v1.1 guard pass. Continue the remaining dataset, settings, auth and provider controls.
Tenth fix committed and pushed as `7d6103e`: Chrome saves a negative city cost as valid before the fix and retains a labelled
error/draft after it. City creation/edit APIs reject negative/nonfinite costs; editor fields are labelled. The
production regression passes through API rejection, unchanged stored values, zero/blank/decimal persistence and
coffee/drinks-none coupling. TypeScript, build, 388 unit tests, memory and v1.1 guard pass.
Eleventh fix committed and pushed as `5d9d31d`: a failed initial expense read produces a false empty tracker with no Retry before
the fix. Chrome now sees unavailable totals/Retry, then recovers 1,301 expenses after fixture restoration. The
production regression fails before and passes after; previous expense mutation regressions pass. TypeScript,
build, 388 unit tests, memory and v1.1 guard pass. Review remaining scroll controls, tags assignment and export artifacts.

Continuation checkpoint: Settings JSON/CSV artifacts pass a production browser check; Chrome extension clicks
produce no observable download and remain separately limited. F12 reproduces missing expense tag assignment/removal
controls. Add an owned, atomic tag selection workflow with retained failure drafts, then finish scroll coverage.
Twelfth fix committed and pushed as `1c9fe62`: expense tags have reachable assignment/removal controls on desktop and mobile.
Chrome verifies selection persistence and removal. A production regression covers rejected save retention,
read retry, assignment totals and invalid tag rejection. Four unit checks cover ownership, deleted expenses,
deduplication, clearing and transactional rollback; all 392 unit tests pass. Settings export artifact check passes.
TypeScript, final production build, memory mirror and v1.1 guard also pass. Commit this fix separately, then run
the complete production browser suite and finish the remaining interactive scroll coverage.
F13 in progress: Chrome's Methodology page presents retired v2/v3 collection and validation as current.
Replace stale product copy with the implemented v1.1 contract, formulas, FX provenance and limitations. Historical
research remains in its archive; no calibration or collection work is reopened.
All 60 production browser checks pass after F12 in 3.1 minutes. F13 TypeScript passes; production build and
interactive verification are underway.
Thirteenth fix committed and pushed as `a4c4352`: Chrome verifies all seven current-method sections, keyboard Enter toggling,
page scrolling to the bottom and narrow-screen containment. TypeScript, production build, all 392 unit tests,
memory and v1.1 guard pass. Continue the final dataset/comparison/climate scroll pass.
F14 in progress: a Chrome-controlled 503 on Sort by Date still reports success and leaves the saved order
unchanged. Move failures are also ignored. Add request/error checks, retry-safe controls and atomic server order
writes. Normal move/reload persistence and successful sorting are verified on the isolated fixture.
Fourteenth fix committed and pushed as `6a001de`: the production regression fails before and passes after, covering rejected moves,
failed sorts, network retry and reload persistence. Chrome verifies error/no false success and restored order after
retry. Two unit checks verify user scoping and rollback; all 394 unit tests pass. TypeScript, build, memory and
v1.1 guard pass. Run the full 61-check browser suite and update the coverage ledger.
Final-suite checkpoint: 60 of 61 pass; the new ordering test passes alone but its initial click sends no mocked
request in the full run. The trace contains only the finally cleanup request. Added an explicit page-readiness
wait to the test, matching the existing initial-data checks, and rerunning the full suite. No production code
changed after `6a001de`.
Checkpoint result: the complete rerun passes all 61 production browser checks in 3.1 minutes. All 394 unit tests,
TypeScript, production build, memory mirror and v1.1 guard pass. The coverage ledger now records the completed
chart, date-bound, methodology and horizontal/vertical scroll checks. The remaining local failure pass and
external/control-surface limits are explicit; the comprehensive goal remains active.

- [x] Inventory routes, controls, existing regressions and practical edge cases in a durable coverage report.
- [x] Verify login, dashboard charts, filters, drill-downs and responsive scrolling.
- [x] Verify itinerary CRUD, dates, tiers, overrides, ordering, climate and transport workflows.
- [x] Verify saved-plan CRUD, loading and comparisons.
- [x] Verify expenses, tags, assignment, bulk actions and Wise CSV import/export; native confirm acceptance has separate production regression evidence.
- [x] Verify city/country library CRUD, generation, history and provider failure/retry controls; live OpenAI new/existing generation is verified.
- [x] Verify local settings, request limits, account screens and methodology navigation; credential/email/OAuth steps are excluded.
- [x] Fix all twenty-nine reproduced defects and commit/push each fix with its evidence.
- [x] Run the required baseline and report tested coverage, problems, fixes and remaining limitations.
- [x] Resolve the owner's scope choice: finish with password changes, account creation, external email delivery and OAuth documented as untested. Chrome native confirm and Settings artifact limitations remain explicit; production regression evidence is separate.

Test production content in Chrome using an isolated database copy and fixture account. Cover empty, populated,
invalid, boundary and failure states where feasible. Existing methodology accuracy work remains closed; provider
credentials stay masked and are never read. Real email delivery and irreversible account actions require a separate
disposable workflow. Record interactive Chrome evidence separately from automated regression results.

## Owner-requested PR #12 merge — COMPLETE

- [x] Confirm the clean working tree and published head `2ea3dbd` against main `51c50fd`.
- [x] Merge PR #12 while preserving its verified implementation commits (`e34ee64`, head `d863e48`).
- [x] Verify the merged tree, sync local main and publish the completion record.

The owner requested publication to main after Chrome testing and the required baseline passed. GitHub has no
configured status checks on this PR. This merge needs no implementation changes.
The merge tree is identical to the published PR head. The recorded 377 tests, five production browser checks,
Chrome interactions and baseline results therefore apply. Local main is fast-forwarded to the merge.

## Shared API keys, city picker and transport requests — COMPLETE

Started at the owner's request after merging PR #11. Saved API keys should be shared by city-generation and
transport dialogs, including already open browser windows. Provider/model preferences remain separate. Preserve
opt-in saving and migrate only previously saved keys; Codex must not read owner-key values.

- [x] Share key storage and live state across every LLM dialog/window; verify migration, clearing and opt-out.
- [x] Make city choices visibly highlighted and selectable by both click and Enter.
- [x] Make every transport call respect configured token/time limits, including fallbacks; stop active and queued batch requests without losing completed results.
- [x] Verify the requested interactions and required baseline; update memory/log for the implementation checkpoint.
- [x] Publish `caf6933` and verification checkpoint `e552ae9`; open [PR #12](https://github.com/mwilczynska/holiday-spend/pull/12) for review.

Chrome verifies immediate click/Enter selection, full-opacity dark highlighting, and saved-key changes between
already-open city and transport dialogs on a disposable production origin. Clear and opt-out synchronize correctly.
The live owner-key ten-leg batch stops with ten cancelled and zero failed; the following run yields nine estimates
and one five-minute timeout. Raising the default to ten minutes lets that route succeed on retry. No estimates were
applied to the itinerary, and Codex did not read the saved key. Transport uses the 64,000-token default throughout.

TypeScript, clean lint, production build, 65 Vitest files / 377 tests, memory mirror and v1.1 guard pass. Production
authentication setup plus four interaction regressions pass on an isolated database copy: click/Enter, shared keys,
ten-leg cancellation with completed-result retention, and failed-only retry. Generated city data and formulas are unchanged.

## Owner-requested PR #11 merge — COMPLETE

- [x] Confirm the clean working tree and published head `362be43`; GitHub reports a clean, mergeable PR against `main`.
- [x] Merge PR #11 without rewriting its verified implementation commits (`5a12f83`, head `28886be`).
- [x] Verify the merged tree and publish the completion record on `main`.

The owner requested publication to `main` after the completed Chrome success/failure checks and baseline. GitHub
has no configured status checks on this PR. No implementation changes are needed for the merge.
The merge tree is identical to the verified PR head, so the recorded 360 tests, five browser checks and baseline
results apply. Local main is fast-forwarded to the merge before this documentation checkpoint.

## Failure-message follow-up — COMPLETE

The continuing owner goal also requires Chrome checks of failed generation and model refresh, with useful error
details. The prior success checks do not prove this requirement. Preserve the successful generation/defaults
evidence below; finish the failure checks and commit this follow-up separately.

- [x] Inspect and improve generation/model-refresh errors where provider details are lost or unsafe.
- [x] Verify controlled failures in Chrome without reading or replacing the owner's saved provider key.
- [x] Run appropriate checks and the required baseline; record evidence.
- [x] Commit and push the follow-up (`515c445`); update PR #11 with the final scope and checks.

Generation and discovery errors preserve provider/HTTP details with credential redaction and actionable guidance.
Schema failures identify invalid fields, and FX validation errors retain their reason as a 502 generation failure.
Chrome verifies a real unavailable-model error in both existing-city and new-city forms. A blocked refresh gives
a connection message and recovers to 78 live account models after the block is removed. GPT-6 Luna max is restored.
The failed Papantla request leaves the database at 207 cities / 64 history rows; Querétaro retains one active record.
TypeScript, lint, build, 64 Vitest files / 360 tests, memory mirror and v1.1 guard pass. Production auth setup plus
four browser regressions pass in a disposable database copy.

## City generation and model discovery — COMPLETE

Started 1 October 2026 at the owner's request. Preserve v1.1 formulas, current RBA validation and browser-only
provider credentials. Accuracy calibration remains closed.

- [x] Investigate the reported failures and verify Querétaro generation and model refresh in Chrome after the fixes.
- [x] Replace the undersized city-generation cap, reject incomplete output, and recover model discovery through current no-key sources.
- [x] Set OpenAI's default to `gpt-6-luna` with `max` reasoning and migrate the prior stored default.
- [x] Verify the UI and required baseline; update project memory and log.
- [x] Commit, push and open [PR #11](https://github.com/mwilczynska/holiday-spend/pull/11) containing the fixes.

The prior performance review next action is superseded by this owner-requested fix; its completed evidence is
retained below. Official OpenAI documentation confirms `gpt-6-luna` and `max` reasoning.

TypeScript, lint, production build, 63 Vitest files / 344 tests, memory mirror and v1.1 guard pass. Isolated production
auth setup plus three browser regressions pass. The authenticated no-key refresh returns 60 current OpenRouter
suggestions. Live Chrome refresh returns 78 OpenAI account models without warnings; Querétaro generates once and
saves one v1.1 history record with GPT-6 Luna max and RBA FX dated 1 October 2026. Provider keys stay within the
app's normal UI/request handling and are not read by Codex. The original failure was not captured before the fixes.

The requested Chrome Recovery skill update is installed and validated. It records reconnect verification, the
sandbox registry diagnostic limitation and the distinction between working browser control and the unverified
sidebar `nodePath` error. Original skill files are backed up locally.

## Requested merges — COMPLETE

- [x] Merge trip climate PR #9 into `main` at its verified head `92f1606` (merge `a1d08aa`).
- [x] Publish performance PR #10 and merge it into `main` after trip climate (merge `1dcaba5`, head `8288d38`).
- [x] Verify both merged PRs and synchronize local `main` in the isolated checkout.

Both merges preserve the original commits. The resulting `main` tree was identical to the verified performance
branch before the merge documentation checkpoint. This fix branch starts from that merged baseline.

## Performance follow-up — COMPLETE

Started 1 October 2026 under the continuing app-performance objective. The current tree already includes the prior
dashboard and track server rendering, bundle splits, payload reductions and import improvements. Recheck the current
production build rather than relying on old route-shell measurements. Preserve full itinerary rendering and saved climate.

- [x] Capture production page readiness and initial request timing using an isolated copy of the local dataset.
- [x] Remove evidenced initial-data waterfalls and avoid redundant full-load requests.
- [x] Verify fresh data after navigation and edits, user scoping, climate loading, and representative page interactions.
- [x] Run the baseline and document measured results and remaining limits.
- [x] Commit and push the verified implementation; record the final checkpoint for publication with this update.

Planner, dataset and settings now use shared database readers on the server. Their HTTP API shapes are preserved;
ten original authenticated responses have byte-identical SHA-256 hashes in the final build. Full page loads avoid
the initial browser data fetches, including saved planner climate. Client navigation refreshes even on a route's first
client visit. Missing weather still collects once and failed records retain the explicit retry path. Stable callbacks
and memoized leg cards prevent unrelated dialogs and header measurements from rerendering all 64 cards.

Measured in headless Chromium on localhost, production builds, five visits per route, with the same isolated copy of
the 64-leg / 59-destination itinerary. Figures are content readiness rather than HTTP response times:

| Route | Before | Final | Initial browser data requests |
| --- | --- | --- | --- |
| `/plan` | 549–686 ms across baseline runs | **212 ms** | 7 → **0** with saved climate |
| `/dataset` | 132 ms | **70 ms** | 2 → **0** |
| `/settings` | 141 ms | **55 ms** | 4 → **0** |

The complete planner HTML is about 1.73 MB decoded and 76–77 KB compressed. All cards remain rendered; the HTTP
guard retains its 512 KiB base limit and adds 24 KiB per card rather than restoring a card cap. Hydrating the complete
editable itinerary still costs time: the first Add Leg dialog appears at about 1.4 seconds, versus 1.78 seconds before
memoization and weather deduplication. Other routes remain under their existing HTML and JavaScript limits.

Verification: TypeScript, clean lint, production build, 63 Vitest files / 334 tests, memory mirror, v1.1 check with the
live CSV unchanged, authenticated HTTP and browser performance checks. All 31 Chromium regressions plus auth setup
pass across focused production runs, including initial data without JavaScript, navigation freshness, full cards,
climate/retry/C/F behavior, model and transport dialogs, sticky summary, saved plans, two/five-plan comparisons and
UI smoke. Server working set was 147–166 MiB after the checks, below 512 MiB. Test-account changes and workflow
writes were confined to the disposable database copy. Measurements describe this local production workload; they
do not measure development compilation or a throttled remote connection.

**Published implementation:** `ded9af3`, pushed to `origin/feat/app-performance`. The temporary production server
is stopped after verification; the normal app database was not used for test-account changes or workflow writes.


## Trip climate — COMPLETE

Visual thesis: compact weather information within the existing planner, with temperature and rainfall distinguished by color.
Content plan: monthly values on cards, a twelve-month dialog with table and chart, and one trip timeline above the cards.
Interaction thesis: shared C/F switching, on-demand annual dialog, chart tooltips identifying city and month.

- [x] Implement and unit-test Open-Meteo Historical Weather API 2021–2025 daily mean, maximum and minimum temperature
      and precipitation using country-checked city coordinates; pin model `era5_seamless`.
- [x] Persist weather in SQLite; collect with city generation/refresh and read saved records in one planner request.
- [x] Show each occupied month's historical mean temperature and monthly precipitation on travel cards.
- [x] Add annual month-by-month chart/table and shared temperature conversion with Celsius default.
- [x] Plot the complete dated itinerary with separate temperature/rainfall axes, loading once after data is ready.
- [x] Remove the twelve-leg rendering limit and all Show all / Show next / Collapse controls.
- [x] Resolve missing destination temperatures with verified location data and transient-provider recovery.
- [x] Investigate the owner-reported Salento rainfall outlier and address the unreliable source series.
- [x] Verify missing data, date boundaries, conversion, provider responses, UI and baseline checks.
- [x] Commit and push the feature branch and open a new PR.

**Current checkpoint:** All 59 distinct itinerary destinations have twelve months saved in SQLite; authenticated
Chrome inspection shows all 64 cards and the complete graph. The UI regression covers stable initial loading,
all fourteen fixture cards, annual data, shared C/F conversion, missing-data retry, mobile width and one bulk read
with no collection after reload. TypeScript, lint, production build, memory sync and the v1.1 guard pass;
62 Vitest files / 330 tests pass using the baseline command, and Playwright setup plus the climate regression pass.
Salento's ERA5 rainfall was reproduced directly upstream and conflicts with official station magnitudes and
seasonality. Its complete 2021–2025 record now explicitly uses the 9 km ECMWF IFS source (August 225.78 mm),
with source metadata and a separate record version; other saved destinations remain valid. The exact upstream
cause is unconfirmed. Authenticated Chrome verifies the corrected Salento card (August 226 mm), annual IFS
attribution, shared C/F conversion and the complete 64-card trip graph. All 708 saved month records have valid
mean/high/low temperatures and precipitation; 58 destinations use ERA5-Seamless and Salento uses IFS.

**Published checkpoints:** `cb329f1` — verified climate calculation/provider foundation; `fb4f8e8` — persisted
weather and collection with city generation/refresh; `ce0b259` — full-itinerary UI and missing-city fixes;
[PR #9](https://github.com/mwilczynska/holiday-spend/pull/9) opened. Database persistence and city-refresh integration
now pass focused tests, including durable reads without provider calls, retry/failure handling, refresh preservation,
identity validation and concurrent request handling. TypeScript passes. The new bulk-read/all-card UI regression passes.

**Owner decisions (1 October 2026):** Use the last five complete years; collect average daily high/low as well as mean,
but show mean only for now. Store weather in the database and refresh it with city-data generation/refresh. Remove
the twelve-card cap and loading controls. The graph must avoid piecemeal initial rendering. Commit work regularly.

The pinned period is the five most recent complete calendar years as of 1 October 2026. Pinning 2021–2025 keeps
results reproducible and avoids silently shifting the period during routine refreshes; select a later five-year period
only as an explicit methodology and cache-version change. This shorter recent window is intended to be more relevant
to trip planning than 2001–2020, but it is not a standard 30-year climate normal and is more sensitive to recent
year-to-year variability.

For each calendar month, daily mean, maximum and minimum temperature are averaged across that month's daily values
over all five years; the mean, average daily high and average daily low are retained. High and low are hidden in the
current UI. Daily precipitation sums are totalled within each year-month and those five monthly totals are averaged,
including snow water equivalent; this is not a predicted stay total. These are gridded historical estimates, not
station observations or forecasts. Undated legs have annual views but no seasonal values. The departure date is
exclusive, matching the planner's nights convention. Climate work does not change cost methodology. See
[`docs/product/trip-climate.md`](../product/trip-climate.md) for sources, calculation details, caching and limitations.

**Superseded by the owner on 5 September 2026:** the earlier carry-over requested same-day transport reference quotes
and an initial tolerance decision. Calibration and tolerance-setting are closed; transport accuracy remains accepted
as reasonably accurate. See the dated owner decision in `docs/dev/LOG.md` and `docs/product/transport-estimation.md`.

## Current scope and decisions

### Owner decisions

**Owner activation decision (18 August 2026):** The owner explicitly authorized v1.1 activation while deferring the
keyed smoke because secure remote-desktop access was unavailable. That exception did not authorize existing-city
migration or CSV changes; the deferred smoke was subsequently completed on 26 August 2026.

**Owner FX decision (26 August 2026):** Each user-triggered v1.1 generation must obtain the latest USD/AUD FX data in
that same LLM call. The checked-in 22 July snapshot remains reproducibility evidence only and must not be a silent
runtime fallback. The returned observation must include an as-of date and source provenance and pass server freshness
and validity checks before any estimate is persisted.

### Repository state (25 August 2026 checkpoint)

The documentation cleanup began with `main` and `origin/main` both at `40f3c65`; it changed no tracked implementation
files. The three verified historical v5 files were moved outside the repository to a named quarantine, so no v5 files
remain untracked in the working tree and none are part of the tracked v1.1 product branch.

### Methodology and product scope

v6.1 research is complete but is not accepted for product cutover. The staged v6.1 CSV will not replace the live
dataset, Phase 11 is cancelled, and the v6.1 generation path will not remain an executable product option.

The live 121-city v1 CSV remains unchanged. The clean v1.1 product branch was created from `main`. v1.1 keeps
v1's anchor definitions and formulas exactly, but the LLM returns ten anchors plus a dated RBA USD/AUD observation;
deterministic server code validates that observation, performs the formulas, and converts USD→AUD. Under the owner's
explicit decision, v1.1 becomes the default for newly generated cities; the originally deferred owner-key smoke passed
on 26 August 2026. Existing cities are not bulk-migrated.

The lived-spending benchmark previously proposed as recommendation 4 is explicitly out of scope. No new collection,
holdout, coefficient fitting, accommodation refit, or existing-city migration is authorized by this plan.

## Plan maintenance

This file is the canonical progress artifact.

- Update `docs/dev/PLAN.md` whenever a task starts or finishes, and before every commit and push.
- Mark pending tasks `[ ]` and verified completed tasks `[x]`.
- Label every phase `TO DO`, `IN PROGRESS`, or `COMPLETE`.
- Keep at most one phase `IN PROGRESS`.
- Update the current phase, exact next action, date, branch, and latest commit at every checkpoint.
- Never mark a task complete before its required verification passes.
- Preserve superseded decisions as dated history rather than deleting them.

## Phase 0 — Preserve history and initialize the new plan — COMPLETE

- [x] Copy the previous root `docs/dev/PLAN.md` to `docs/dev/archive/plans/PLAN-city-cost-v6-1-final-2026-08-18.md`.
- [x] Add a `SUPERSEDED — not current` banner to the archived plan.
- [x] Replace root `docs/dev/PLAN.md` with this tracked v1.1 checklist.
- [x] Record the v6.1 retirement decision in `docs/dev/LOG.md` and the archived v6 research pointer.
- [x] Keep the retired v6.1 plan, handoff, loop prompt, and release recommendation out of the clean product branch.
- [x] Run `npm run docs:sync-memory` and `npm run docs:check-memory`.
- [x] Verify the archived plan is complete and unchanged apart from its banner.
- [x] Commit and push the planning transition (`2d74c0b`).

## Phase 1 — Close v6.1 without erasing it — COMPLETE

- [x] Mark v6.1 research complete but rejected for product cutover.
- [x] Cancel Phase 11 permanently.
- [x] Record that the staged v6.1 CSV must never replace the live CSV.
- [x] Preserve all v5/v6 experiments, holdouts, staged artifacts, and historical conclusions unchanged.
- [x] Confirm the live CSV and default v1 path remain untouched.
- [x] Commit and push the final v6 documentation state.
- [x] Create and push the annotated tag `city-cost-v6.1-research-final-2026-08-18`.
- [x] Record the tag and final commit in this plan (`335e61b`).
- [x] Perform no further implementation work on the archived v6 branch.

## Phase 2 — Create the clean v1.1 product branch — COMPLETE

- [x] Create `feat/city-cost-methodology-v1-1` from `main`.
- [x] Carry across only this plan, the archived prior plan, and a concise v6 retrospective.
- [x] Record the live 121-city CSV hash as an invariant: `63b13a8774c66999c5f99aade671ca357f65b949`.
- [x] Add a guard proving v1.1 tooling cannot write or regenerate the live CSV.
- [x] Selectively port live provider/model discovery.
- [x] Selectively port provider-specific reasoning effort, including `max` where supported.
- [x] Preserve browser-only API-key handling.
- [x] Defer generic persistence/API provenance to the explicit Phase 4 boundary; no v6-specific helper was imported.
- [x] Selectively port deterministic country identity handling into the v1.1 planner boundary.
- [x] Do not import v5/v6 experiment data, source collectors, canaries, migration tooling, fitting scripts, or release validators.
- [x] Run the baseline inherited from `main` (typecheck, build, 144 tests, memory check).
- [x] Commit and push the clean v1.1 foundation (`f5db69b`).

## Phase 3 — Implement formula-preserving v1.1 — COMPLETE

- [x] Preserve `llm_prompt_new_cities_1.md` unchanged as the exact v1 rollback prompt.
- [x] Add a versioned v1.1 prompt requesting only the existing ten USD anchors, region, confidence, and comparable-city reasoning.
- [x] State honestly that values are holistic model estimates; do not claim live page inspection.
- [x] Exclude derived tiers and currency conversion from the model response.
- [x] Add a strict `CityCostV11AnchorResponse` schema requiring all ten anchors to be finite and positive.
- [x] Implement pure `materializeCityCostV11`.
- [x] Copy every current v1 formula exactly, including `accom_4_star = hotel_3star_2p × 1.80`.
- [x] Preserve every current planner field and direct drink input.
- [x] Perform arithmetic before currency conversion.
- [x] Round final daily/accommodation values to whole AUD and direct drink inputs to cents.
- [x] Initially load USD→AUD from the checked-in, source-attributed FX snapshot; superseded by the owner's 26 August
  decision to return a fresh RBA observation from the same generation call.
- [x] Persist FX ID, hash, rate, source, and as-of date in the materialization result for the Phase 4 adapter.
- [x] Keep conversion arithmetic server-side. As of 26 August, the LLM supplies only the dated source observation;
  the server validates, inverts when necessary, and fails closed without a valid recent RBA value.
- [x] Keep requested city identity and country metadata outside the pure materializer for the Phase 4 integration boundary.
- [x] Add deterministic formula, schema, prompt, selector, and live-CSV guard tests.
- [x] Commit and push the v1.1 materializer (`f72fb9b`).

## Phase 4 — Persistence, API, and UI integration — COMPLETE

- [x] Use requested city identity plus canonical country metadata for v1.1.
- [x] Eliminate the separate metadata LLM call for v1.1.
- [x] Fail without partial persistence on invalid anchors, unsupported country, missing FX, or provider failure.
- [x] Add `methodologyVersion: "v1.1"`.
- [x] Add estimate source `llm_city_generation_v1_1`.
- [x] Persist anchors, provider, model, reasoning effort, prompt version, formula version, FX provenance, request context, and confidence notes.
- [x] Persist `evidenceBasis: "holistic_model_estimate"`.
- [x] Do not fabricate source observations, evidence grades, or statistical intervals.
- [x] Add generic methodology provenance to `/api/estimates`.
- [x] Include direct drink input fields in the v1.1 source map so all persisted planner inputs have API-visible provenance.
- [x] Display v1.1 methodology, anchors, model, reasoning, and FX provenance on `/dataset`.
- [x] Preserve historical v1, v6.0, and v6.1 record readability without retaining an executable v6 generator.
- [x] Add `CITY_COST_METHODOLOGY_VERSION=v1|v1.1`.
- [x] Preserve exact legacy v1 generation when explicitly set to `v1`.
- [x] Make `CITY_COST_METHODOLOGY_V6=true` produce a clear configuration error and never activate v6.1.
- [x] Keep v1 as the temporary default until Phase 5 passes.
- [x] Add persistence, API-provenance, UI, selector, and rollback regressions.
- [x] Commit and push the integration phase (`2757c88`).

## Phase 5 — Verify and activate v1.1 for new cities — COMPLETE

- [x] Prove formula parity for identical anchors and FX.
- [x] Test formula and rounding boundaries through golden fixtures and the deterministic check.
- [x] Prove v1.1 makes one provider call and no separate metadata call; after the 26 August FX decision, that same
  call must use web search for current RBA FX while planner identity remains server-side.
- [x] Prove failed generation leaves no partial city or estimate through the pre-persistence adapter boundary.
- [x] Prove explicit `v1` still selects the historical prompt and path.
- [x] Prove historical v6 records remain readable through the generic provenance parser.
- [x] Prove the live CSV hash and all 121 rows remain unchanged (`0e273cef…`, checked by the deterministic command).
- [x] Run a user-key functional smoke for Tottori, Toowoomba, and Brno through Chrome on 26 August 2026.
- [x] Verify each smoke city has ten positive anchors, deterministic tiers, one LLM call, and complete persisted/UI
  provenance. Tottori retained its historical v6.1 row; Toowoomba and Brno were added as v1.1 rows.
- [x] Treat the smoke as operational validation only, not an accuracy benchmark.
- [x] Record the owner-approved activation under the 18 August smoke-deferral decision; the later 26 August smoke pass
  is recorded in Phase 7.
- [x] Make v1.1 the default for newly generated cities under the owner's explicit smoke-deferral decision; the deferred
  owner-key smoke was subsequently completed and no longer remains open.
- [x] Run the complete post-activation baseline: typecheck, build, 36 Vitest files / 161 tests, memory checks, and the
  deterministic v1.1 check.
- [x] Keep `CITY_COST_METHODOLOGY_VERSION=v1` as the immediate rollback.
- [x] Regenerate no existing city automatically.
- [x] Run TypeScript, build, tests, documentation checks, and the deterministic v1.1 check.
- [x] During the owner-directed smoke deferral, rerun the full baseline and verify the live CSV, archived refs, and
  tracked product branch without activating v1.1; the later local v5 copies were quarantined outside the repository.
- [x] Publish the current v1.1 handoff and loop with the owner-smoke procedure.
- [x] Make the full 19-field planner boundary explicit, including direct `drink_coffee` cent precision.
- [x] Add an automatic `npm run dev` guard for OneDrive reparse-point `.next` caches so a bad generated cache cannot
  make the local server appear hung.
- [x] Commit and push the v1.1 activation (14452b5; final completion pointer follows).

## Phase 6 — Final archival and bloat removal — COMPLETE

- [x] Make the v1.1 plan, handoff, and loop the only active city-cost workstream documents.
- [x] Confirm no v5/v6 experiment corpus or migration artifact entered the tracked clean product branch; the later local
  v5 working-tree copies were verified against the archive and quarantined outside the repository.
- [x] Retain only a concise summary of useful v6 findings and links to the archived branch/tag.
- [x] Preserve generic model discovery, reasoning controls, country identity, and persistence improvements.
- [x] Remove active references to v6 activation, Phase 11, staged migration, and pending holdouts; remaining mentions are explicit historical pointers or rollback guardrails.
- [x] Reduce the active verification baseline to shipping product checks and deterministic v1.1 checks.
- [x] Confirm the archived v6 branch and annotated tag are present locally and on origin; preserve them indefinitely.
- [x] Run the complete pre-activation baseline during the owner-directed smoke deferral.
- [x] Run the complete final baseline after owner-authorized v1.1 activation.
- [x] Confirm the branch is clean and pushed at the final completion checkpoint.
- [x] Mark the methodology plan complete; subsequent authenticated product validation is tracked separately in Phase 7.

## Phase 7A — Performance and runtime hardening — COMPLETE

The first authenticated browser pass found a product/runtime defect, not a methodology defect. `/settings` recovered
after a delay and `/estimates` rendered, but `/dataset` remained on its loading state during a 10-second navigation
window. The port-owning local Next process reached approximately 1.65 GB while navigating the core routes. Treat that
incident as the reason for this hardening phase; do not run keyed generation while the local runtime is unstable.

### 21 August 2026 checkpoint evidence

- The final `npm run build` passed and produced a deterministic standalone artifact. The existing handled `/api/export`
  dynamic-route diagnostic still appears during static-page generation.
- `npm start` owned port 3000 through PID `43316`. The process was stopped immediately after testing. Initial RSS was
  `59.6 MiB`; post-route steady RSS was `87.6 MiB`, below the documented `512 MiB` budget.
- Cold route readiness was `/` `2.714s`, `/plan` `27.5ms`, `/plan/compare` `52.3ms`, `/track` `32.7ms`, `/dataset`
  `56.7ms`, `/estimates` `54.2ms`, and `/settings` `44.5ms`. Warm readiness ranged from `55.8ms` to `325.1ms`;
  every route returned HTTP 200.
- `npm run performance:check` passed all seven route-shell checks: `27–106ms` and `26,826–26,852` bytes per shell.
- The complete post-hardening baseline passed: TypeScript, production build, 37 Vitest files / 171 tests, the memory
  mirror check, and `npm run methodology:v1.1:check`.
- The first corrected standalone attempt exposed and then fixed two startup defects: `.env.local` was not loaded by the
  direct standalone child, and Next standalone tracing omitted the Windows `argon2` native prebuild. Startup now loads
  Next environment configuration, traces the native prebuild, and lazy-loads argon2 so the first route stays within the
  5-second budget.
- The prior clean production process baseline was approximately `74 MB`; the app-off control had port 3000 closed, no
  app-owned Node server, total CPU around `6–8%`, disk near idle, and approximately `16.7 GB` RAM available.
- The exceptionally long resumed Codex/Windows Terminal session showed separate intermittent rendering bursts while the
  app was off; restarting Chrome helped substantially but did not eliminate all lag. This is recorded as an observed
  interactive-session source, not attributed to Next.js or the browser application.

- [x] Capture the reproducible cold/warm route-shell baseline for `/`, `/plan`, `/plan/compare`, `/track`, `/dataset`,
  `/estimates`, and `/settings`, including shell bytes and server RSS.
- [x] Make startup deterministic: distinguish the `npm run dev` recovery path from the standalone production path,
  fail with a clear actionable message when `.next` is absent, load the project environment, and document the smoke
  command as `npm run build` followed by `npm start`.
- [x] Bound initial planner and dataset/history DOM work: `/plan` renders at most 12 leg cards initially, `/dataset`
  renders at most 25 city rows and 20 history rows, while full in-memory data remains available for search, editing,
  generation history, and planner totals. Planner and dataset API views omit fields they do not need.
- [x] Add deterministic regression/performance coverage for lightweight API views, pagination/bounds, startup failure,
  route readiness, shell response budgets, and the 5-second / 512 MiB local budgets.
- [x] Stage `.next/static` and `public` beside the local standalone server, skip unchanged staging by build ID, and make
  the performance check fail when a rendered shell references a missing static asset.
- [x] Reuse one derived-leg/date index per dashboard request instead of re-deriving and sorting the itinerary for every
  expense and chart date. Fully warm dashboard API requests fell to `1.12–1.65s` from the earlier `6–21s` range.
- [x] Bound `/track` to 50 expenses per page while full filtered data continues to drive totals and bulk actions.
- [x] Capture authenticated API request durations/bytes and complete the read-only route/console pass in Chrome on the
  stable runtime. `/plan`, `/dataset`, and `/track` rendered 12, 25/20, and 50 initial rows/cards respectively; all app
  requests returned HTTP 200. Chrome-extension message-channel warnings were observed separately from application logs.
- [x] Repeat the remaining verification from a fresh Codex CLI session. Chrome control was restored after the owner
  approved a repository ownership repair; no browser storage, cookies, passwords, or provider keys were inspected.
- [x] Run the complete post-change baseline and update the handoff/log for this authenticated hardening checkpoint.
- [x] Bring fresh-server authenticated data readiness for `/` and `/track` within the 5-second local budget. Preserve
  complete-data calculations and record cold and warm evidence separately rather than hiding cold initialization cost.

### 25 August 2026 cold-readiness completion evidence

- Fresh standalone restarts and authenticated Chrome navigation put dashboard data readiness at `1.96s` and track data
  readiness at `4.03s`, both below the 5-second local budget. The earlier slower measurements remain recorded as the
  pre-repair/pre-pinning baseline rather than being overwritten.
- `/track` now requests a server-paged 50-row joined view while its response separately carries the exact full-filter
  expense count, included AUD total, and complete ID set used by delete-all. Focused regression coverage proves page
  slicing does not narrow those full-set values.
- The track-specific itinerary view returns only assignment labels and derived leg dates; it does not calculate or
  transfer planner costs and intercity transports that the expense screen never consumes.
- The process-cold expense response fell from `456,140` to `29,391` transferred bytes (`-93.6%`), and the itinerary
  response fell from `45,078` to `7,350` bytes (`-83.7%`). Chrome verified page 2 as rows 51–100 of 973, filter reset
  to page 1, and the empty Manual filter as exactly 0 expenses / AUD 0.
- The complete baseline passed: TypeScript, production build, 39 Vitest files / 177 tests, documentation memory check,
  and the deterministic v1.1 check. The known handled `/api/export` build diagnostic remains unchanged. The local
  production server was stopped after measurement.

### 25 August 2026 authenticated continuation evidence

- Chrome control was restored in the fresh CLI after the owner approved changing repository ownership from
  `Administrators` to the current Windows user. No browser storage, cookie value, password, or provider key was read.
- The authenticated `/plan` failure was traced to standalone client chunks returning HTTP 404. The local launcher now
  stages `.next/static` and `public` beside `server.js`, marks the staged build ID, and skips unchanged staging.
  `npm run performance:check` now validates every static asset referenced by the route shells.
- The final shell/static check passed all seven routes at `97–3697ms`, `26,826–26,852` bytes, and 12 referenced static
  assets. Final steady RSS was `103.8 MiB`, below the `512 MiB` budget; the test server was stopped afterward.
- Authenticated bounds passed in Chrome: `/plan` rendered 12 of 67 legs, `/dataset` rendered 25 city and 20 history
  rows, and `/track` rendered 50 of 973 expenses with pagination. `/plan/compare`, `/estimates`, and `/settings` also
  rendered; all observed application requests returned HTTP 200.
- Reusing one derived-leg/date resolver per dashboard request reduced fully warm API durations to `1.12–1.65s`.
  Dataset API durations were `1.47s` and `2.21s`; settings requests were `88–131ms`; the plan-comparison request was
  `74ms`. The first-server dashboard and track requests remain above the 5-second target and are the next work item.
- Chrome emitted intermittent extension message-channel errors during navigation. They were not accompanied by failed
  application requests or application exceptions and are recorded as browser-extension noise, not an app pass claim.
- The complete checkpoint baseline passed: TypeScript, production build, 38 Vitest files / 175 tests, documentation
  memory check, and `npm run methodology:v1.1:check`. The build emitted the existing handled `/api/export` diagnostic.

### 25 August 2026 verification rerun

- The current `main` and `origin/main` tips are both `40f3c65`; the archived v6 branch and annotated tag remain present
  locally and on `origin`.
- The current baseline passed: TypeScript, production build, 37 Vitest files / 171 tests, the memory mirror check, and
  `npm run methodology:v1.1:check`. The build emitted the existing handled `/api/export` dynamic-route diagnostic and
  exited successfully.
- The deterministic check again confirmed 19 planner fields, 121 live CSV rows across 58 countries, and live CSV
  SHA-256 `0e273cef4b80c1ce39d467316888e4d40159fc4ff0d389f9e9203adb9fa0aee8`.
- `npm run performance:check` passed against a temporary `npm start`: all seven route shells returned HTTP 200, with
  the slowest cold shell at 2.892 seconds and shell sizes from 26,826 to 26,852 bytes. The temporary server was
  stopped afterward and port 3000 is closed. The check requires a running server; a standalone invocation without one
  is not an application result.
- No authenticated Chrome route/console pass or owner-key generation smoke was run; those remain open.

## Phase 7 — Functional webapp validation — COMPLETE

**Was paused on 3 September 2026** while Phase 8 is the active workstream, so that only one phase is in progress. The
completed checks below remain accurate and stay marked `[x]`; the remaining authenticated route workflows are open.

This is a post-rollout product smoke, separate from the completed methodology baseline. Use an authenticated local
session and record the browser surface used. A route returning HTTP 200, a build passing, or a manually visible page
does not by itself prove the interaction works. Do not inspect, copy, log, or persist the owner's provider key.

**Owner-key generation evidence (26 August 2026):** Chrome generated Tottori, Toowoomba, and Brno with one OpenAI
Responses call each, `gpt-5.6-luna`, reasoning `max`, and a required web-search call for current RBA FX. Authenticated
`/api/estimates` cross-checks showed 10 positive anchors, 19 planner fields, complete v1.1 provenance, and RBA
25 August FX at `1.398601` AUD/USD for every active row. The final baseline passed: TypeScript, production build,
40 Vitest files / 180 tests, memory mirror, deterministic formula/FX checks, and unchanged live CSV hash
`0e273cef4b80c1ce39d467316888e4d40159fc4ff0d389f9e9203adb9fa0aee8`.

**Planner/model-picker evidence (26 August 2026):** The Add Itinerary Leg dialog now keeps Cancel, Add City, and Add
Leg together, gives the active and selected city options dark high-contrast treatments, and reveals all legs after
either existing-city or generated-city leg creation. Both city-generation surfaces show model suggestions in a
four-column desktop grid with a two-column narrow-screen fallback. Playwright verified the dialog actions and exact
selected-city color, and provider-specific mocked
discovery verified Anthropic and Google Gemini model selection plus Refresh Models resetting each provider default.
The browser suite now pins one hostname, development PIN, and NextAuth environment and waits for the credential
response, preventing unrelated local secrets or a hostname split from invalidating authentication. The checkpoint
baseline passed TypeScript, production build, 41 Vitest files / 184 tests, memory mirror, and deterministic v1.1 checks.

### Completed checks — COMPLETE

- [x] Fast-forward the complete v1.1 history into `main`, push it to origin, and pass the post-merge baseline:
  typecheck, production build, 36 Vitest files / 161 tests, memory mirror check, and deterministic v1.1 check.
- [x] Improve Add Itinerary Leg selection contrast and actions, reveal all legs after either city-add path, compact
  model suggestions into four desktop columns, and verify Anthropic/Google Gemini selection and Refresh Models behavior.
- [x] Define cumulative dashboard chart lines in the rendered legend and tooltip: actual spend, actual spend on legs
  still marked planned, planned estimate, and total trip budget; distinguish dashed estimates/budget from solid spend.
- [x] Align single-leg and bulk intercity transport model pickers with city generation: discovered model lists,
  four-column desktop layout, and Refresh Models resetting the selected provider default; verify Anthropic and Google.
- [x] Extend intercity transport estimation with the city-generation reasoning-effort selector, provider-native
  effort parameters, and full-width model grids across both transport and new-city surfaces; verify the OpenAI,
  Anthropic, and Gemini request mappings plus the focused browser geometry.
- [x] Support selecting multiple Wise CSV exports, parse each file independently into the existing import pipeline,
  and show a safe in-page error when the import endpoint returns non-JSON; verify preview and confirmation submission
  with two files.
- [x] Remove obsolete v1.1, v4, and v5 branch pointers only after proving their tips remain reachable from `main` or
  the protected v6 archive; preserve `feat/city-cost-methodology-v6` and
  `city-cost-v6.1-research-final-2026-08-18` locally and on origin.
- [x] Add new cities with a user-entered OpenAI key and verify the default path is methodology `v1.1`, source
  `llm_city_generation_v1_1`, and exactly one generation call containing the required current-FX web search.
- [x] For the generated cities, verify ten finite positive anchors and all 19 deterministic planner fields, including
  direct drink inputs, are available and usable when adding a planner leg.
- [x] Verify generated-city persistence survives reload and does not modify
  `data/reference/city_costs_app_aud.csv`.
- [x] Verify `/dataset` generation-history labelling shows methodology, source type, provider/model, reasoning effort,
  prompt and formula versions, FX snapshot/rate/as-of date, anchors, request context, confidence notes, and evidence
  basis without presenting modelled values as observed prices.
- [x] Cross-check the generated rows and labels through `/api/estimates`; confirm persisted database values and
  API provenance agree with `/dataset`.
- [x] Complete the separately deferred Tottori, Toowoomba, and Brno owner-key smoke and provenance checks from
  Phase 5.

### Remaining authenticated checks — COMPLETE

**Workflow pass, 3 September 2026 (Chrome, authenticated production build, demo data).** Mutating checks were run
against a seeded fictional trip, not the real dataset; the real database was backed up twice, verified, restored
afterwards and confirmed byte-identical across all 21 tables.

- [x] All seven routes render with **zero console errors**, navigated client-side through the new `next/link` sidebar.
- [x] `/plan/compare` empty state is graceful: "No saved plans yet" with a link to the planner.
- [x] Added a leg (Lisbon, 4 nights) through the Add Leg dialog: plan moved from 6 legs / 33 nights / $8,779 to
  7 / 37 / $10,303, dates auto-derived as 2026-04-04 to 2026-04-08.
- [x] Reloaded `/plan`: the leg, its tiers, dates and $1,525 total all persisted.
- [x] Deleted the leg; totals returned exactly to 6 legs / 33 nights / $8,779.
- [x] Traveller count 2 to 3 rescaled the trip $10,303 to $15,474 — a factor of 1.502, not a flat 1.5, because
  accommodation does not scale linearly. Verified the `cities` table was **not** rewritten: Lisbon's base costs are
  byte-identical before and after, confirming the "stored for two people, scaled at runtime" invariant.
- [x] Saved two plan snapshots and compared them. `/api/saved-plans/compare` returned both with correctly differing
  data (4 countries / 33 points versus 5 / 37), and all three dynamically imported charts rendered: 19 bars with
  real widths and two line curves with 1,513 and 1,688 characters of path data.
- [x] `/track`: exclude and re-include round-tripped exactly ($4,101 to $4,037 to $4,101); delete removed one row
  (83 to 82 expenses).
- [x] Tagging: create, attach, filter and detach all work. A tag owned by another user is refused —
  `{ tagIds: [99] }` returned `added: 0` and wrote no `expense_tags` row.
- [x] Leg reassignment: moving a $103.81 expense from Bangkok to Kyoto moved Thailand's actual from 2014 to 1910 and
  gave Japan 104, exactly the expense amount. A non-existent leg returns 404 and changes nothing.
- [x] Wise CSV import: preview parsed 408 rows (326 importable, 77 skipped) and **wrote nothing** — the count stayed
  at 83. Confirming imported 326, giving 409. Re-importing the same file imported 0 and reported 326 duplicates, the
  count stayed 409, and the database holds zero duplicate `wise_txn_id` values.
- [x] Failure and validation states leave **no partial records**. Across an invalid expense, malformed JSON, a
  non-existent leg reference, and city generation with no provider key, the expense, city, leg and estimate counts
  were identical before and after (409 / 203 / 6 / 59).

### Defect 4 — malformed JSON reported as a server error

`await request.json()` throws a `SyntaxError` on a malformed body, and 32 route handlers call it. `handleError`
matched only `ZodError` and `AuthRequiredError`, so a bad request body fell through to `Internal server error` with
HTTP 500 — blaming the server for a client mistake and hiding the cause from the caller.

Fixed once in `src/lib/api-helpers.ts`, covering all 32 routes: a `SyntaxError` whose message names JSON now returns
`400 Request body is not valid JSON.` The match is deliberately narrow — an unrelated `SyntaxError` still returns
500, so a genuine server fault is not silently reclassified as a client error. Five tests added in
`src/lib/api-helpers.test.ts`. Verified end to end: malformed JSON returns 400 while a valid request still creates
the expense.

### Defects found and fixed

**1. Editing an expense left `amountAud` stale — silent, and it corrupted every total.**
`PUT /api/expenses/[id]` wrote the new `amount` but never recomputed `amountAud`. Every total in the app sums
`amountAud`, never `amount`, so an edited amount appeared in the expenses list and was silently absent from the
dashboard, country and category totals. Reproduced directly: expense 2307 held `amount = 250` alongside
`amount_aud = 9.26`. The handler now recomputes the conversion whenever amount, currency or date changes, and fails
closed by storing `null` if a rate cannot be resolved, which the dashboard already excludes rather than treating as
zero. Verified end to end: 9.26 became 500 for a 500 AUD edit.

**2. The same handler wrote the entire request body to the row.**
It used `set({ ...body })`, so a caller could write any column, including reassigning the expense to another
`userId`, flipping `isDeleted`, or changing `id` and `source` — none of which the edit form exposes. Now validated
against an explicit Zod schema of the nine editable fields. Verified: a request carrying
`userId: "attacker"`, `isDeleted: 1` and `id: 99999` changed only the amount.

Four regression tests added in `src/lib/expense-update-route.test.ts` covering recalculation, leaving `amountAud`
alone for non-monetary edits, ignoring unexposed fields, and refusing another user's expense. Suite is now 50 files /
228 tests.

**3. Accessibility — fixed 3 September 2026.** Two distinct problems sat behind the one Radix warning.

The command palette used by every `SearchableSelect` — the city pickers on `/plan` and `/dataset` — rendered a
`DialogContent` with **no accessible name at all**, so screen readers announced an unnamed dialog. `CommandDialog`
now takes `title` and `description` props rendered `sr-only`, and `SearchableSelect` passes its own placeholder, so
the city picker announces "Select a city".

Separately, no dialog in the app had a `DialogDescription`. Radix still sets `aria-describedby` to an id it expects a
description to own, so all thirteen dialogs pointed assistive technology at an element that did not exist — a
dangling reference is worse than none. Every `DialogContent` now has a matching description.

Verified in Chrome against a production build: the bulk transport dialog, the Add Itinerary Leg dialog and the city
picker all resolve both `aria-labelledby` and `aria-describedby` to real text, and the console is silent where it
previously logged a warning on each open.

### Original checklist

- [x] Confirm `/`, `/plan`, `/plan/compare`, `/track`, `/dataset`, `/estimates`, and `/settings` render without
  unexpected console-visible or user-visible errors.
- [x] Add a new trip leg in `/plan`, select its city, dates, accommodation, food, drink, and activity tiers, and save.
- [x] Reload `/plan` and verify the new leg, selected tiers, traveller scaling, overrides, and calculated totals
  persist correctly.
- [x] Add, edit, and remove an intercity transport item; verify transport stays separate from city-cost methodology
  and survives save/reload.
- [x] Create or update a saved plan snapshot and verify `/plan/compare` shows consistent summary totals, cumulative
  series, country allocation, and category allocation.
- [x] In `/dataset`, verify the city library/database table loads, existing and generated rows are distinguishable,
  labels and filters are understandable, and edit controls target the intended row.
- [x] Exercise representative `/track` behavior: add, edit, tag, exclude/reinclude, reassign, and delete a manual
  expense, and verify planned-versus-actual views respond correctly.
- [x] Verify settings changes that affect traveller count persist and rescale planner totals without rewriting city
  base costs.
- [x] Exercise relevant empty, validation, provider-failure, and retry states; verify failures leave no partial city,
  estimate, leg, or expense records.
- [x] Record defects with route, action, expected result, actual result, browser surface, and reproducible evidence;
  fix and rerun affected checks before marking this phase complete.

### Next-session implementation checklist — COMPLETE

- [x] Call transport LLMs concurrently for multiple legs.
  - When more than one destination leg is selected in the bulk transport dialog, dispatch one estimate request per
    city/leg concurrently instead of awaiting the current sequential loop.
  - Preserve each leg's route, dates, traveller count, provider, model, reasoning effort, allowed modes, and context;
    keep success/error state attached to the correct leg so one failed request does not hide the others.
  - Use bounded, provider-aware concurrency and confirm rate-limit behavior. Keep the single-leg path and the later
    apply step unchanged.
  - Acceptance: requests overlap for N selected legs, every response is matched to its city, partial failures remain
    visible, and no transport row is duplicated or applied to the wrong leg.
  - Verified by focused Vitest coverage (12 tests across the scheduler, transport adapter, and planner UI regression);
    the single-leg path and apply loop remain unchanged.

- [x] Document and roughly test how transport costs are estimated. Documented and directionally tested; calibration
  deliberately not pursued — see the owner decision recorded under the accuracy sub-item below.
  - Current pipeline, to verify against the implementation before testing:
    1. The authenticated route loads the origin and destination legs, travel date, city/country metadata, traveller
       count, allowed modes, reference date/booking context, and route facts such as same/different country or region.
    2. It sends those inputs through the frozen `llm_prompt_intercity_transport_1.md` contract, which asks for
       one-way, standard-adult costs for the supplied travellers, with explicit assumptions and source basis.
    3. The selected OpenAI, Anthropic, or Gemini adapter tries web-grounded estimation first (web search or Google
       Search where supported), passing the selected provider-native reasoning effort. The prompt asks for live
       pricing when available and conservative model knowledge when it is not; it does not call a paid fare API or
       apply a deterministic fare formula.
    4. If the browse call fails, the adapter makes a strict JSON, non-search fallback call and records the fallback
       reason. A missing key or provider failure fails the request rather than inventing a value.
    5. The server extracts and schema-validates JSON, keeps at most four genuinely plausible modes, removes duplicate
       modes, cleans labels/notes, and rounds each `total_aud` to whole AUD. The row draft cost must equal that total.
    6. The UI shows assumptions, confidence, source basis, notes, and any citations for review; the user chooses an
       option (or the bulk flow applies the selected top option), and only then is the transport row saved.
  - Accuracy smoke test for the next session: select a small fixed fixture of short/long, domestic/international
    routes with different plausible modes; record date, traveller count, search/fallback path, provider, model, and
    all returned options/assumptions/citations; compare one-way totals with same-assumption operator or aggregator
    quotes captured on the same day; report absolute and relative error, median/range, and notable outliers by route.
    Keep the check explicitly directional rather than a scientific benchmark, use mocked responses or saved quote
    fixtures for repeatability, and decide an initial tolerance plus whether more routes are needed.
  - [x] Documented the runtime pipeline, estimation boundary, provider grounding/fallback behavior, JSON validation,
    review/apply flow, and known limitations in `docs/product/transport-estimation.md`.
  - [x] Added `buildTransportAccuracyReport` with a four-route mocked adapter smoke and deterministic coverage for
    matched/missing modes, absolute and relative error, median/range summaries, provenance retention, and outlier
    flagging. The focused run passed 7 tests on 26 August 2026; the full suite passed 49 files / 214 tests, TypeScript
    passed, and the production build completed (with the existing handled `/api/export` dynamic-server diagnostic).
  - [x] Exercised one authenticated planner route end to end with OpenAI `gpt-5.6-luna` at Maximum effort; the
    corrected web-search path returned two review-only options with visible citations and no itinerary mutation.
  - [x] Performed one directional aggregator sanity check: the A$24 standard-coach option versus an independent
    two-seat redBus reference of A$19.76 produced A$4.24 absolute / 21.4% relative error, inside a provisional 25%
    tolerance. This is not a calibrated benchmark because the route date is historical and the sample is one route.
  - [x] Captured same-day aggregator fares for three upcoming itinerary routes on 5 September 2026, in
    `data/reference/transport_accuracy_references_2026-09-05.json`: Bangkok to Phuket (bus, A$88 for two), Koh Lanta to
    Bangkok (bus, A$90), Colombo to Chennai (flight, A$402). The source quotes per adult while the app stores costs for
    two, so the doubling is applied in the reference file rather than left for the comparison to infer. Both the
    cheapest listed fare and a representative mid-tier option are recorded, because the tolerance decision depends on
    which one the estimate is meant to predict. South American and long-haul legs were left out rather than filled in
    from a source with a different fare basis.
  - [x] Ran estimates for the three routes on 5 September 2026 with OpenAI `gpt-5.6-luna` at Maximum effort, review
    only. Median relative error 36.4% against the cheapest listed fare and 25.0% against the representative fare;
    every estimate high; the one route that fell back was the worst on both bases. Recorded in
    `data/reference/transport_accuracy_run_2026-09-05.json`. Directional, not a calibration - three routes, one
    provider, one day - so no tolerance is set yet.
  - [x] Diagnosed and fixed the fallback that run exposed: at maximum effort, reasoning tokens exhausted the 12,000
    `max_output_tokens` budget, so the response carried no message and the generic "returned no text output" hid the
    cause. The error now names the truncation and the reasoning-token count, and the budget rose to 32,000.
  - [x] Measured the output-token budget rather than guessing it. Usage is logged on every OpenAI transport call;
    the three routes used 8,830 to 12,259 total output tokens, so 32,000 carries about 2.6x margin. The old 12,000 cap
    sat inside that range, which is why the same route failed on one run and not another. Recorded in
    `data/reference/transport_token_usage_2026-09-05.json`.
  - [x] Added the effort ladder: on budget exhaustion the grounded call is retried one rung down (`max`, `xhigh`,
    `high`) before web search is abandoned, since truncation is a reason to think less rather than to stop searching.
  - [x] Made both provider request limits configurable under Settings, with `LLM_MAX_OUTPUT_TOKENS` /
    `LLM_REQUEST_TIMEOUT_MS` overrides and generous defaults (64,000 tokens, 300 seconds against a measured working
    range of ~12,300 tokens and two minutes). Added the request timeout, which did not exist before - nothing bounded
    a provider call, so the token cap had been doing that job by accident.
  - [x] Stated the estimand in prompt v1.1 (`llm_prompt_intercity_transport_v1_1.md`): the typical fare a traveller
    would actually book, not the cheapest and not premium, with connecting transfers only where unavoidable. v1 stays
    frozen behind `TRANSPORT_PROMPT_VERSION=v1`, and the files are identical from `Output rules:` onward so any output
    difference is attributable to the estimand. Re-running the three routes moved the median relative error from
    25.0% to **2.5%**, and removed the upward bias: v1 overshot on all three, v1.1 undershoots slightly on two and is
    exact on the third. Recorded in `data/reference/transport_accuracy_run_v1_1_2026-09-05.json`.
  - [x] **Owner decision, 5 September 2026: no tolerance will be set, and the route set will not be widened.** The
    methodology is accepted as reasonably accurate and not fully methodologically tested, and that trade is deliberate.

    The limits are known and recorded rather than pending: three routes, one run each, one provider and model; two of
    the four route classes have no coverage and the two `domestic_long` samples are both Thai buses; one of the three
    v1 comparisons is confounded by a fallback; Bangkok to Phuket is still 16.7% low; and there is no repeat-run
    measurement, so the noise floor is unknown.

    Widening was declined on cost-of-evidence grounds, not oversight. The `tolerance` argument to
    `buildTransportAccuracyReport` feeds only its `outliers` list and reaches no user-facing surface, so setting it
    would change nothing anyone sees; its value would be as a regression gate for future prompt or model work, which
    is not planned. Against that, a defensible tolerance needs same-day reference fares across two or three
    aggregators with their fare bases normalised — the per-adult versus per-booking difference alone would otherwise
    read as a factor-of-two model error — plus repeat runs to establish a noise floor.

    This project has been here before. `docs/prompts/README.md` records v5 experiments 085 to 094 as rejected, and v6
    and v6.1 are archived as rejected approaches retained only for audit. Further calibration work has a poor track
    record here relative to its cost.

    **Do not reopen this as unfinished work.** The prompt v1.1 estimand change was worth making because the contract
    genuinely failed to state what it should return; that is a specification defect, and a different thing from
    chasing a calibrated tolerance. If a future change alters the prompt, provider or model, re-measure then — the
    procedure is in `docs/product/transport-estimation.md` and the references are reproducible.

- [x] Add an opt-in API-key save checkbox everywhere an LLM key is entered.
  - Add the same clearly labelled checkbox to every OpenAI, Anthropic, and Gemini key input, including city-cost and
    single/bulk transport dialogs. Persist a key only in the browser when the user opts in; clearing the checkbox or
    removing the key must clear the stored value. Never send keys to logs, the repository, or the database.
  - Acceptance: the choice and key behavior are consistent across all provider inputs, and a fresh unchecked input
    does not silently restore a previously saved key.
  - Verified across city generation, planner import, and single/bulk transport inputs with shared storage utility tests,
    focused UI-source coverage, and TypeScript validation.

- [x] Place reasoning effort beside the model picker.
  - In both transport-estimate dialogs and both city-cost estimate dialogs, put the reasoning-effort control next to
    the model picker at desktop widths, with a sensible stacked layout on narrow screens. Preserve the four-column
    full-width model grid and provider-specific supported-effort behavior.
  - Acceptance: the two controls remain visually associated for every provider, are usable at narrow widths, and the
    selected effort still reaches the correct provider request.
  - Verified by focused UI-source coverage for all four city/transport dialogs, provider request mapping tests for
    OpenAI, Anthropic, and Gemini, and TypeScript validation.

- [x] Keep repeated dashboard country visits as separate chronological rows.
  - Change Country Comparison grouping to coalesce only uninterrupted consecutive itinerary legs with the same
    country. If the itinerary leaves a country and later returns, emit a second row at the later position instead of
    merging totals across the trip; retain the existing totals and category calculations within each block.
  - Acceptance: `A, A, B, A` renders as `A, B, A` in itinerary order, while `A, A, B, B` remains `A, B`, with
    regression coverage for totals and repeated-country labels.
  - Implemented with itinerary-ordered country-block IDs; actual expenses follow their resolved leg block, and
    unmatched actuals remain appended as country/unassigned rows. Focused country-block totals/order tests and
    TypeScript validation pass.

## Phase 8 — Webapp performance remediation — COMPLETE

The dashboard chart extraction and Recharts split were initially deferred, then completed on 4 September 2026.
The original dependency analysis and verified outcome are retained in Step 4. Every step is complete.

The owner reported the app as extremely slow. Investigation on 3 September 2026 found the Phase 7A evidence invalid
and produced a corrected authenticated baseline.

### Corrected evidence (3 September 2026)

Measured authenticated as `dev-local-user`, the owner of all 1,300 expenses, 62 legs and 62 saved plans.

- `scripts/check-webapp-performance.mjs:34` fetches with `redirect: 'follow'` and no session cookie. Every route 307s
  to `/login?callbackUrl=…` and the script never inspects `response.redirected`, so all seven recorded route numbers
  describe the login page. The 26-byte spread across seven "different" page sizes at `docs/dev/PLAN.md:207` is the length delta
  of the `callbackUrl` value.
- Development serves **14.04 MB** of JavaScript for `/` (10.14 / 9.48 / 9.18 MB for `/plan`, `/dataset`, `/track`).
  The equivalent production first-load JS is **263 kB / 177 kB / 154 kB / 146 kB** — a 53–63× difference.
- Route documents are ~28–30 KB empty shells with no server-rendered data. `/estimates`, the only server-rendered
  page, ships 174 KB of real content.
- Warm API latency is **13–82 ms**, so server compute is not the bottleneck at current data volumes.
- Observed in the owner's own session: six dashboard requests all completed within 46 ms of each other after
  **~7,005 ms**. They did not each perform 7 s of work; they blocked on one shared resource and released together.
  This is the synchronous module-scope migration block in `src/db/index.ts` (≈465 lines before `export const db` on
  line 486) plus the argon2 native module loaded transitively through `src/lib/auth.ts`.
- Payload waste: `/api/countries` returns 166,194 bytes where `?includeCities=false` returns 5,508;
  `/api/estimates?view=dataset` returns 434,234 bytes largely discarded by the client; unpaginated `/api/expenses`
  returns 613,933 bytes.
- Duplicate requests in the dev log are React StrictMode's dev-only double-invoke, not a defect.
  `src/app/page.tsx:630` is a single `useEffect` with `[]` deps. This must not be "fixed".
- The repository is at `C:\Dev\holiday-spend` and is **not** inside OneDrive. The OneDrive section of `CLAUDE.md` is
  obsolete. An orphaned pre-move copy remains at `%USERPROFILE%\OneDrive\projects\holiday-spend`.

### Step 0 — Get the webapp running and keep it running — COMPLETE

- [x] Separate development and production build directories (`.next-dev` vs `.next`) in `next.config.mjs`. They
  previously shared one directory and wiped each other, forcing full cold recompiles and surfacing as
  `ChunkLoadError: Loading chunk app/layout failed`. `scripts/prepare-next-dev.mjs` and `.gitignore` follow.
- [x] Set `NEXTAUTH_URL` in `.env.local`, clearing the repeated `[next-auth][warn][NEXTAUTH_URL]`.
- [x] Document the development-versus-production startup path in `CLAUDE.md`, including that `npm start` disables the
  development PIN and that all data belongs to `dev-local-user`.
- [x] Verified: a cold dev start writes only `.next-dev` and leaves `.next` untouched; a production build run while
  the dev server is live preserves both trees and the dev server keeps serving. Authenticated walk of `/`, `/plan`,
  `/plan/compare`, `/track`, `/dataset`, `/estimates`, `/settings` returned HTTP 200 for all seven.

Committed as `7e3509f`.

### Step 1 — Attribute the ~7-second cold stall — COMPLETE (original premise disproved)

The stall was reproduced exactly and then attributed by direct in-process instrumentation. The planned remedy —
gating the `src/db/index.ts` migration block — would have recovered about five milliseconds and is therefore not
worth doing for performance.

Reproduction: a cold dev server whose readiness was polled over TCP only, so no HTTP request could warm a module,
served its first `/api/dashboard/summary` in **7,225 ms**, matching the owner's reported 7,005 ms. The second request
took 72 ms.

Temporary instrumentation inside `src/db/index.ts` and `src/lib/auth.ts` measured:

```
[perf] new Database():         5.5 ms
[perf] db migration block:     4.8 ms
✓ Compiled /api/dashboard/summary in 880 ms (925 modules)
GET /api/dashboard/summary 200 in 7225 ms
```

Independent probing confirmed SQLite is not involved: opening the database costs 3.9 ms, both pragmas 1.6 ms, the
first real query 0.1 ms, and counting all 1,300 expenses 0.1 ms. The migration block is idempotent and effectively
free.

With webpack compilation at 880 ms and database work at roughly 10 ms, the remaining ~6.3 seconds is Node
instantiating the route's 925-module graph, where development serves every module as a separate file read.

The dev-versus-production A/B on the identical cold request confirms it. `/login` is `force-dynamic` and calls
`getServerSession`, so it exercises the same auth and database module graph without needing a session:

| Cold first request to `/login` | Warm |
| --- | --- |
| `npm run dev` — **7.404 s** | 0.036 s |
| `npm start` — **2.659 s** | 0.305 s |

- [x] Reproduced the stall deterministically and attributed it by measurement rather than inference.
- [x] Established that the `src/db/index.ts` migration block costs 4.8 ms and is not a performance problem.
- [x] Ran `wal_checkpoint(TRUNCATE)`, reclaiming the 4.1 MB WAL to 0 bytes. Retain as a startup pragma in Step 6 for
  hygiene, not as a speedup.

**Superseded (3 September 2026):** the planned remedy of gating the `src/db/index.ts` migration block is dropped. The
cold stall is inherent to development mode and is fixed by running production, not by changing application code. This
made Step 5 the critical path rather than deferred work.

Two earlier figures in this investigation were measurement artifacts and are recorded here so they are not reused: a
1,734 ms "module load" was `tsx` compiling TypeScript, and an 830 ms "cold" dashboard reading came from a readiness
probe against `/login`, which imports auth and the database and so warmed what was being measured.

Committed as `b966748`.

### Step 2 — Fix the measurement harness — COMPLETE

- [x] `scripts/check-webapp-performance.mjs` signs in over the NextAuth credentials endpoint, using
  `WEBAPP_AUTH_PIN` against a dev server or `WEBAPP_AUTH_EMAIL` and `WEBAPP_AUTH_PASSWORD` against a production
  build, with a small cookie jar because Node's `fetch` does not persist cookies.
- [x] `assertNotRedirectedToLogin` fails whenever a response was redirected or lands on `/login`. It runs whether or
  not credentials are configured, because it is the assertion that makes every other number trustworthy.
- [x] Records decompressed JavaScript bytes per route, plus authenticated API latency and payload bytes.
- [x] Every route and endpoint is sampled `WEBAPP_SAMPLES` times (default 3) and reported as a median instead of a
  single reading.
- [x] `WEBAPP_REQUIRE_BUILD=false` allows the same harness to measure `npm run dev`.
- [x] Three regression tests added: routes redirecting to `/login` fail the check, the development mode runs without a
  production build, and repeated samples report a median. The suite is 49 files / 220 tests.

**Verified against the running app.** With credentials the check passes and reports the corrected baseline below. With
credentials removed — the exact configuration that produced the invalid Phase 7A numbers — all seven routes now report
`redirected to /login … would describe the login page, not the route` and the run exits 1.

### Corrected baseline (3 September 2026, authenticated production build)

| Route | Shell | JavaScript, decompressed | Files |
| --- | --- | --- | --- |
| `/` | 27,289 B | **1,068,839 B** | 15 |
| `/plan/compare` | 28,397 B | **1,015,023 B** | 14 |
| `/plan` | 27,943 B | 763,642 B | 17 |
| `/settings` | 27,594 B | 658,654 B | 16 |
| `/track` | 27,921 B | 653,380 B | 14 |
| `/dataset` | 27,734 B | 615,956 B | 15 |
| `/estimates` | 167,151 B | 518,309 B | 10 |

Route shells respond in 4-12 ms. Authenticated API medians: `/api/countries?includeCities=false` 3 ms / 5,508 B;
`/api/itinerary` 7 ms / 42,901 B; `/api/expenses?view=track` 10 ms / 29,947 B; `/api/dashboard/summary` 13 ms / 757 B;
`/api/dashboard/burn-rate` 15 ms / 79,776 B; `/api/estimates?view=dataset` 9 ms / 132,011 B.

Assets are gzipped but chunked with no `content-length`, so the figure recorded is the decompressed size — roughly
four times the transferred bytes, and the amount the engine actually parses. The budget is 1.25 MiB per route.

**New finding:** `/plan/compare` is the second-heaviest route at 1,015,023 B and had not appeared in any earlier
analysis. It carries the comparison charts. Worth including when the Recharts dynamic-import item in Step 4 is done.

### Step 3 — Payload and navigation — COMPLETE

- [x] `/settings` and `/track/add` now request `?includeCities=false`. Both read only scalar country fields, so the
  payload falls from **166,194 to 5,508 bytes** on each, a 96.7% reduction. `/plan` already used this variant.
- [x] `/api/estimates?view=dataset` no longer assembles 203 full rows, attaches history to each, and sorts them only
  to discard the result; the lightweight shape is built directly and the summary derives from the query rows so both
  views agree.
- [x] Heavy provenance blobs (`anchors`, `inputSnapshot`, `sources`, `fx`, `evidenceGrades`, `intervals`,
  `collectionTelemetry`, `missingness`) are no longer sent for every city and every history row. They accounted for
  **91%** of that response — 201,528 bytes across 203 rows plus 194,137 across 59 history rows — while the page renders
  them for one selected city at a time. A new `?cityId=` mode serves the full record on demand (about 25 KB), and
  `/dataset` fetches it when a city is selected. `toListProvenance` names the retained scalar fields explicitly so a
  new blob field cannot silently start shipping in the list payload.
- [x] `/api/countries` groups cities with a `Map` instead of an O(71x203) filter per country.
- [x] Prefetch restored: `DesktopSidebar` and `MobileNav` use `next/link` instead of `router.push`, which had disabled
  Next's viewport prefetching for all nav items. The pending-state spinner is preserved.

Measured on a production build, authenticated:

| Payload | Before | After |
| --- | --- | --- |
| `/settings` and `/track/add` country fetch | 166,194 B | **5,508 B** |
| `/api/estimates?view=dataset` | 434,234 B | **132,011 B** |
| `/dataset` initial JSON total | 600,428 B | **298,205 B** |

The plan's sub-100 KB target for `/dataset` was **not** met and is not reachable this way: the remaining 166,194 bytes
are `/api/countries`, which supplies the dataset table itself. The page filters and sorts all rows client-side, so
trimming it further requires server-side search rather than a payload change. Recorded rather than quietly dropped.

Verification: 49 Vitest files / 217 tests pass, including three new route tests covering the slim list shape, the
`?cityId=` full-provenance mode, and an unknown city. TypeScript, the production build, the memory mirror and the
deterministic v1.1 check all pass; all seven core routes returned HTTP 200 authenticated.

Committed as `63cd370`.

### Step 4 — Render hot paths — COMPLETE

The initial 3 September checkpoint passed `npx tsc --noEmit`, `npx next lint`, 49 Vitest files / 217 tests and a
production build while the dashboard items remained open. The 4 September completion and verification follow below.

The original entry estimated the `/plan` country-option cost as "~28,400 NFKD-normalise plus four-regex operations per
render". That estimate is superseded by direct measurement: 5.037 ms per render, recorded below.

- [x] Memoized `canonicalCountryOptions` in `src/app/plan/page.tsx`. It was rebuilt on every render, including every
  keystroke, at a measured **5.037 ms**, because `getSelectedCountryPreview` re-scanned every saved country for each
  of the 245 `KNOWN_COUNTRIES` and `findKnownCountryMetadata` runs `slugifyId` — an NFKD normalise plus four regex
  replaces — on every call. Each saved country is now resolved once into a `Set` of canonical ids, and the result is
  wrapped in `useMemo` keyed on `countries`. Measured **0.045 ms**, a **112x** improvement. Outputs were verified
  byte-identical between the old and new implementations before the change was kept.
- [x] Built one shared `cityOptions` array with `useMemo` in `src/app/plan/page.tsx` and passed it to every `LegCard`
  and the Add Leg dialog. Each of up to 12 leg cards previously built its own ~200-object array inline during render,
  which also handed `SearchableSelect` a new `options` identity every time and so permanently defeated the `useMemo`
  at `src/components/ui/searchable-select.tsx:44`, re-sorting ~200 options with `localeCompare` per card per render.
- [x] Loaded `TransportEstimateDialog` (675 lines) through `next/dynamic` and mounted it only after first open,
  latched so its state survives close and reopen. It was previously mounted unconditionally inside every leg card —
  roughly a dozen instances — for dialogs the user had not opened, each with its own hooks and a `localStorage` read.
- [x] Applied the same dynamic-import and mount-on-first-open treatment to `BulkTransportEstimateDialog` (785 lines)
  and `PlannerNewCityDialog` (516 lines) in `src/app/plan/page.tsx`, and to `CityGenerationPanel` (455 lines) and the
  dataset `PlannerNewCityDialog` in `src/app/dataset/page.tsx`. `CityGenerationPanel` already rendered only for a
  selected city, so it needed the bundle split rather than a mount gate.
- [x] Memoized the `legs.map(...)` array passed to `BulkTransportEstimateDialog`, which defeated that component's
  internal `useMemo` by identity in the same way `cityOptions` did.

First-load JavaScript after these splits, from the production build:

| Route | Before | After |
| --- | --- | --- |
| `/dataset` | 154 kB | **127 kB** |
| `/plan` | 177 kB | **169 kB** |
- [x] Memoized the dashboard derivation chain in `src/app/page.tsx`. `categoryChartData`, `barData`, `chartBurnData`,
  `staggeredCountryBands` and the cumulative maxima previously recomputed on every render, so toggling
  `showCountryDailySpend`, `categoryMode` or `expandedChart` re-mapped and re-sorted the whole category list, country
  list and burn series. These had to move above the loading early-return, because hooks cannot be called after a
  conditional return. `staggeredCountryBands` matters most: a new array each render re-ran
  `BurnCountryHeaderStrip`'s `useLayoutEffect`, which calls `getBoundingClientRect` per band and forces a synchronous
  layout during commit.
- [x] **Done on 4 September 2026.** The deferral analysis below is kept as dated history; the outcome follows it.
  Extract the three inline chart render functions in `src/app/page.tsx`
  — `renderCountryChart`, `renderCategoryChart`, `renderBurnChart` — into `React.memo` components, and split the
  Recharts bundle off `/`.

  *Corrected rationale:* the earlier claim that calling them as functions makes Recharts rebuild and re-measure its
  subtree was overstated. React reconciles by element type, so the charts are not remounted. The real benefit is
  skipping the chart subtree when unrelated state changes — toggling `expandedChart` or `categoryMode` currently
  re-renders all three.

  *What the refactor actually requires,* measured rather than assumed. The three renderers close over only a few
  values (`barData`, `showCountryDailySpend`, `categoryChartData`, `chartBurnData`, `staggeredCountryBands`,
  `budgetCeiling`, `chartYAxisMax`), all already memoized. The obstacle is the helper web in the same 1,349-line
  file, counted by use outside the chart bodies:

  | Helper | Uses inside charts | Uses elsewhere |
  | --- | --- | --- |
  | `fmtAud` | 2 | 13 |
  | `SummaryStatCard` | 0 | 9 |
  | `getCountryBandKey` | 1 | 3 |
  | `getBurnChartMetrics` | 1 | 2 |
  | `BurnCountryHeaderStrip` | 2 | 1 |
  | `ExpandedChartLegend` | 1 | 1 |
  | `WrappedCategoryTick`, `BurnRateTooltip`, `BurnRateLegend` | 1 each | 0 |

  Only three helpers are chart-exclusive. The rest need a shared module, making this a three-file, roughly 600-line
  reorganisation of the most-used page in the app. There is a further constraint: the renderers are defined after the
  loading early-return, so memoizing them in place is not possible without moving them above it, as the derivation
  chain already had to be.

  *Why it is deferred:* the `React.memo` half is interaction polish, and the bundle-split half loads in parallel with
  the three dashboard API calls, so it improves time-to-interactive for the stat cards rather than chart speed.
  Neither justifies that reorganisation ahead of the lower-risk work in Steps 6 and 8. The corrected harness now
  measures `/` at 1,068,839 bytes, so the effect of doing it can be verified precisely whenever it is picked up.
- [x] Applied `next/dynamic` to the three Recharts components on `/plan/compare`, behind fixed-height placeholders
  that reserve the same space so the layout does not shift. That route's decompressed JavaScript fell from
  **1,015,023 to 538,967 bytes**, a 47% reduction, and its first-load figure from 236 kB to **104 kB**.
- [x] **Done on 4 September 2026.** The same split on `/`, together with the `React.memo` item above — they were one
  refactor, as the deferral note predicted. The original note is kept below as dated history.

  *Original note:* Recharts is imported directly into `src/app/page.tsx` rather than through extracted components, so
  splitting it requires first extracting roughly 200 lines of chart JSX that closes over a dozen values — the same
  refactor as the `React.memo` item below, and the riskiest remaining change on a page whose correct rendering was only
  just verified in a browser.

  *Outcome.* The estimate of a three-file, ~600-line reorganisation was close in shape and wrong about the obstacle.
  The helper-use table measured the wrong thing: what a bundle split requires is that nothing statically imported by
  `page.tsx` imports Recharts, and every Recharts reference already sat inside the three renderer bodies. No helper had
  to be rewritten — the shared ones moved verbatim into `src/components/dashboard/dashboard-chart-parts.tsx`, which is
  deliberately Recharts-free.

  | Measure | Before | After | Change |
  | --- | --- | --- | --- |
  | `/` first-load JS | 266 kB | **144 kB** | −46% |
  | `/` route size | 147 kB | **24.8 kB** | −83% |
  | `/` decompressed JS (harness) | 1,068,839 B | **636,953 B** | −431,886 B, −40% |
  | `src/app/page.tsx` | 1,352 lines | 707 lines | −645 |

  `/` was the heaviest route in the app and is no longer; `/plan` now is, at 764,620 bytes. Verified in an
  authenticated production browser session across all six render paths — inline and expanded, for each of the three
  charts — by counting plotted elements in the DOM rather than reading a downscaled screenshot: 32 country bars,
  7 category bars with percentage labels, 3 burn lines with 21 country reference areas and the budget ceiling line, the
  staggered three-row country header strip, and live tooltips on both the country and burn charts. No React, hydration
  or chunk errors; the only console output was a Chrome-extension message-channel artefact present on other routes and
  predating the change.

  Note the interaction: splitting `/plan/compare` moved Recharts out of the shared chunk, so `/` now carries it alone
  and its route chunk grew from 26.4 kB to 147 kB while its first-load total barely moved (263 kB to 266 kB). The
  case for splitting `/` is that its charts cannot render until three API calls return, so the chart bundle could
  load in parallel with those fetches rather than before them. The case against is that they are core
  above-the-fold content, so the split trades a smaller initial bundle for a visible loading placeholder.
- [x] Ran the Step 4 baseline: `npx tsc --noEmit`, `npx next lint` (clean), 49 Vitest files / 217 tests, production
  build, and the memory mirror. Authenticated production walk returned HTTP 200 for all eleven routes.

**Browser verification (3 September 2026, Chrome, authenticated production build).** The gap recorded above is now
closed.

- `/` renders after hydration with no console messages at all. Both bar charts and the cumulative line chart draw:
  60 `.recharts-rectangle` nodes with non-zero widths across three `.recharts-bar` layers, plus three
  `.recharts-line` series. An earlier screenshot appeared to show empty charts; that was an artifact of downscaling a
  1709 px viewport to a 1400 px JPEG, which renders the 4 px-tall bars as almost nothing. The DOM was checked
  directly rather than trusting the image.
- `/plan` renders 62 legs with the 12-leg initial bound intact and no console errors.
- `BulkTransportEstimateDialog` opens correctly from its `next/dynamic` chunk on first click, reporting 61
  estimatable legs with 3 selected by default, which also confirms the memoized `bulkTransportLegs` prop.
- The Add Leg dialog opens and its city picker lists all **203** options in correct alphabetical order, confirming
  the shared `cityOptions` array and that `SearchableSelect` still sorts.
- `/dataset` renders with the provenance card populated, including the anchor grid and FX snapshot. The network trace
  shows exactly the intended two calls: `/api/estimates?view=dataset` for the slim list, then
  `/api/estimates?cityId=medellin` when a city is selected. This confirms the Step 3 on-demand provenance design end
  to end in the browser.

One pre-existing accessibility warning surfaced and is **not** caused by this work: `Missing 'Description' or
'aria-describedby={undefined}' for {DialogContent}`, a Radix warning about the dialog component itself. Worth fixing
separately.

### Step 5 — Production as the normal run mode — COMPLETE

Step 1 established that the cold stall is a development-mode cost. Production serves the same cold request in 2.659 s
against 7.404 s, and ships 263 kB of first-load JavaScript for `/` against 14.04 MB. Running production is therefore
the single largest available improvement, and this ownership question is the only thing preventing it.

All itinerary, expense and saved-plan rows belong to `dev-local-user`, and `claimLegacyDataForUser`
(`src/lib/user-data.ts:53-58`) adopts only `userId IS NULL` rows, so no other account inherits them.

The owner configured a development password of `1234`. Testing confirmed it authenticates in development and resolves
to `dev-local-user`, but it cannot reach production:

| | `npm run dev` | `npm start` |
| --- | --- | --- |
| `pin=1234` | HTTP 200, session `dev-local-user` | **HTTP 401, anonymous** |
| `/` | renders | 307 to `/login` |
| Development PIN field | rendered | not rendered |

Three conditions must hold before `dev-local-user` can sign in to a production build, and none currently do:

1. `src/lib/auth.ts:20` sets `devPin` to `undefined` when `NODE_ENV === 'production'`, so the PIN path does not exist
   there at all.
2. `user_passwords` has no row for `dev-local-user`, and `verifyEmailPasswordCredentials` returns `invalid` without
   one.
3. `dev-local-user.emailVerified` is `null`, and `src/lib/native-auth.ts` returns `unverified` in that case, so a
   password alone is still refused.

`1234` also cannot be the production password: `validatePasswordStrength` (`src/lib/password.ts`) requires at least
ten characters and rejects all-digit values.

- [x] Added `npm run auth:set-local-password` (`scripts/set-local-password.ts`). It prompts for a password with echo
  suppressed, never accepts one as an argument or environment variable so it cannot reach shell history or logs,
  reuses `hashPassword` and `validatePasswordStrength` from `src/lib/password.ts` rather than inventing a policy, and
  offers to mark the local address verified. It refuses to run under `NODE_ENV=production`, and refuses cleanly with
  no database write when no interactive terminal is present.
- [x] Under explicit owner authorization, a short local development credential was set directly for `dev-local-user`
  and the address was marked verified. This deliberately bypassed `validatePasswordStrength`, which rejects values
  under ten characters and all-digit values, and was done with a throwaway script deleted immediately afterwards. The
  credential exists only in the gitignored, untracked `data/travel.db`; no value was written to any tracked file, and
  the committed tool retains the strict policy for normal use.
- [x] Production sign-in confirmed end to end on a clean, uninstrumented build.

### Step 5 result — production is now usable

Signed in as `dev-local-user` against `npm start`, all seven core routes returned HTTP 200:

| Route | Time | Bytes |
| --- | --- | --- |
| `/` | 1.603 s (first request, includes warm-up) | 27,311 |
| `/plan` | 0.569 s | 27,885 |
| `/plan/compare` | 0.274 s | 28,342 |
| `/track` | 0.265 s | 27,940 |
| `/dataset` | 0.265 s | 27,931 |
| `/estimates` | 0.271 s | 167,096 |
| `/settings` | 0.239 s | 27,613 |

Authenticated API latency was 0.218-0.263 s across the three dashboard endpoints, `/api/itinerary` and the paginated
`/api/expenses`. Against development this replaces a 7.4-second cold start and 14.04 MB of JavaScript for `/` with a
1.6-second first request and 263 kB.

Two diagnostic notes. Earlier production sign-in attempts returned `CredentialsSignin` and created no rate-limit row;
a clean rebuild resolved it, so the cause was a stale standalone bundle rather than the credential, which verified
correctly against the stored hash throughout. And `emailPasswordEnabled` was wrongly suspected first: the login page
renders `hasEmailPassword` from the same flag and was rendering email and password fields, which already disproved
that hypothesis before instrumentation confirmed the flag was true.

Committed as `3b3b541` (the interactive password tool) and `f7ea031` (the verified production run mode).

### Step 6 — Indexes and per-request lookups — COMPLETE

- [x] Added twelve indexes in the runtime bootstrap, alongside the two that already existed for `auth_tokens`:
  `expenses(user_id, date)`, `expenses(leg_id)`, `itinerary_legs(user_id, sort_order)`, `itinerary_legs(city_id)`,
  `itinerary_leg_transports(leg_id)`, `saved_plans(user_id)`, `cities(country_id)`,
  `city_estimates(city_id, estimated_at)`, `city_price_inputs(city_id)`, `expense_tags(tag_id)`,
  `fixed_costs(user_id)` and `tags(user_id)`. Each statement is wrapped so a missing table in a partially built
  test database is never fatal.
- [x] Verified with `EXPLAIN QUERY PLAN` rather than assumed. All seven representative queries now report
  `SEARCH ... USING INDEX` where they previously reported a full scan: expenses by user and date, expenses by leg,
  legs by user and sort order, transports by leg, saved plans by user, cities by country, and estimates by city.

The motivation is correctness and headroom, not measured latency. Foreign keys are enforced but SQLite does not
index child FK columns automatically, so every delete on `user`, `cities` or `itinerary_legs` previously scanned each
referencing table in full. Warm API responses were already 3-15 ms at current volumes, and remain so.

- [x] **Decided against caching `tokenVersion`,** which the plan originally proposed. Measured, the lookup takes
  **4.4 microseconds** — 0.013 ms across a three-call dashboard load, or 0.145% of a single warm API response. It is
  a primary-key lookup. A TTL cache would trade delayed session revocation, a real security property, for a saving
  that does not register against a 3 ms response. Recorded as rejected rather than left open.
- [x] `/` and `/track` are server-rendered and the dashboard endpoints are consolidated. `/dataset` (143 ms gap,
  ~300 kB payload that would be serialised twice, two more route extractions) and `/settings` (112 ms gap, 5.7 kB,
  least-visited page, 411-line interactive component) were measured and deliberately left client-rendered: the
  returns flattened from 543 ms to 220 ms to these, for progressively more work. Decision, not an omission. Original item: server-render initial data for `/`, `/track`, `/dataset` and `/settings`, and consolidate the
  three dashboard endpoints behind one shared resolver. Still gated on the Step 2 harness showing a real gap; it
  currently does not.

### Step 7 — Test suite audit — COMPLETE (no tests removed; the premise was wrong)

The audit ran and removed **no tests**. Recording why, because the conclusion contradicts the plan that set it up.

**Method.** Rather than judging by name, module reachability was computed transitively from the real entry points
(`src/app`, `src/components`, `src/middleware.ts`). Sixteen of seventy `src/lib` modules are unreachable from the
running app, carrying roughly 2,400 lines of tests — apparently the retired v3/v4/v5 research the plan targeted.

**Why they stay.** Those modules are the readers of retained methodology evidence, not dead code. `data/reference/`
still holds `accommodation_property_panels_2026_2027.json` (1.9 MB), `accommodation_reference_windows_2026_2027.json`,
`city_cost_collection_batches.json`, `city_cost_pilot_enrichment.json`,
`hanoi_accommodation_classification_reconciliation_2026.json`, and 42 files under `observations/`. Each unreachable
module parses or validates part of that corpus, and its `npm run methodology:*` entry point still works —
`methodology:batches:validate` and `methodology:accommodation-windows:validate` were run and pass.
`CLAUDE.md` states directly: *"Do not move or rename files under `data/reference/` without updating their readers."*

So "unreachable from the app" was the wrong test for "useless". These modules are unreachable **by design**: they are
offline validators for evidence the project deliberately retains for audit and reproducibility. Deleting them would
have looked like decisive cleanup while orphaning 2.2 MB of retained evidence and breaking its audit path.

Two further exclusions: `city-cost-v1-1-guard` is the live-CSV guard behind `npm run methodology:v1.1:check`, which
the plan's own rules protect; and `transport-estimation-accuracy` is the harness for the still-deferred transport
accuracy task, so removing it would delete in-progress work.

**Quality check.** The suite contains no tautological assertions — no `expect(true).toBe(true)` or equivalent — and no
tests that merely restate the implementation. It is better written than the audit assumed.

- [x] Computed module reachability transitively rather than trusting file names.
- [x] Established that the retired-research tests guard retained evidence and must stay; validators re-run and pass.
- [x] Confirmed no tautological or framework-only tests exist.
- [x] Removed four dependencies that are declared but imported nowhere in the repository: `swr`, `date-fns`,
  `shadcn` (a scaffolding CLI listed as a runtime dependency) and `tw-animate-css` (absent from every stylesheet).
  Verified against `git grep` across the tree and against the lockfile, which showed each as a direct dependency with
  no dependents.
- [x] Removed `src/app/fonts/GeistMonoVF.woff` (67,864 bytes), referenced nowhere; only `GeistVF.woff` is loaded.
- [x] Renamed `tests/playwright/performance-bounds.spec.ts` to `render-bounds.spec.ts` and its describe block to
  `initial render bounds`. Its three tests assert row counts and never a duration; calling them "performance" implied
  a timing guarantee they never made, which matters more now that `npm run performance:check` measures timings for
  real. The tests themselves are sound and are kept.

Counts unchanged at 49 Vitest files / 220 tests, because nothing was removed from the suite. Verified with
TypeScript, `next lint`, a clean production build from an emptied `.next`, the memory mirror, and the deterministic
v1.1 check with the live CSV hash unchanged.

### Step 8 — Documentation — COMPLETE

- [x] Add the requested line verbatim to `CLAUDE.md` and mirror it into `AGENTS.md`.
- [x] Replaced the obsolete OneDrive section of `CLAUDE.md`, mirrored into `AGENTS.md`. The file stated "The
  repository lives inside OneDrive", which is false: the working tree is `C:\Dev\holiday-spend` and OneDrive is
  `%USERPROFILE%\OneDrive`. Verified that `.next`, `.next-dev`, `data/` and `data/travel.db` carry no reparse points.
- [x] Recorded the orphaned pre-move copy at `%USERPROFILE%\OneDrive\projects\holiday-spend`, which has no `.git`
  directory and a dehydrated `scripts` reparse point, as a trap not to open.
- [x] Retained `scripts/prepare-next-dev.mjs` rather than deleting it, with the reason stated: it finds nothing to do
  on the current path, but is cheap, harmless, and would matter again if the repository moved back under a synced
  root. The historical failure it guards against is preserved as dated context rather than erased.

## Phase 9 — README for a public audience — COMPLETE

`README.md` should let a potential employer reading the repository cold understand what the app is, what problem it
solves, and what it looks like, before it asks them to install anything. The current file does not do that. It opens
with two sentences of description, then moves through the product model and stack into `.env` setup, `npm ci`,
`npm run db:seed` and `npm run dev` — developer setup occupies the middle of the document, above anything
product-facing. There are no screenshots and no `docs/images/` directory. There is no architecture summary and no
description of how city costs are actually derived, only a pointer to `/estimates` as a route name. `Useful Commands`
lists retired v3/v4/v5 research entry points (`methodology:pilot`, `methodology:batches:validate`,
`methodology:observations:validate`) and omits the active verification baseline, `npm run docs:check-memory` and
`npm run methodology:v1.1:check`. `npm run build && npm start` is listed as a bare command with no indication that it
is the normal way to run the app, and `NEXTAUTH_URL` is not mentioned. Nothing states that this is a private personal
project, so the sign-in flow reads as an invitation.

- [x] Open with a jargon-free explanation of what the app is and the problem it solves — planning and tracking spend
  across a long multi-city trip — placed above the product model, stack and any setup instructions.
- [x] Capture screenshots of the main routes: `/` (planned versus actual dashboard), `/plan` (planner), `/plan/compare`
  (plan comparison), `/track` (expense tracking) and `/dataset` (city-cost library). Do not reference any image until
  it exists.
- [x] Store the captured images under `docs/images/` and reference them from `README.md` with relative paths.
- [x] Add a short feature overview covering itinerary planning, budget modelling across accommodation, food, drinks and
  activities, planned-versus-actual tracking, Wise CSV import, and LLM-backed city-cost generation.
- [x] Add a brief, honest technical section: the stack, how the app is put together, and the city-cost methodology in a
  few sentences, linking to the `/estimates` route and to `docs/product/`.
- [x] Move developer setup below the product-facing content and correct it: install, `npm run dev` for editing code
  versus `npm run build && npm start` for using the app, the environment variables actually required (including
  `NEXTAUTH_URL`), and the active verification baseline from `CLAUDE.md`.
- [x] Replace the `Useful Commands` block's retired research entry points with the commands a reader would actually
  run, keeping the baseline commands together.
- [x] State plainly that this is a private personal project and that there is no public sign-up.
- [x] Verify every relative link and image path in `README.md` resolves in the repository before marking this phase
  complete.

## Phase 10 — Expense CSV export — COMPLETE

- [x] Added an Export button to `/track`, alongside the existing Import. `/api/export?format=csv` already existed but
  was reachable only from Settings and always returned every expense.
- [x] `/api/export` now accepts the same filters as `/api/expenses` — `cat`, `source`, `from`, `to`, `leg`, `tag` — so
  a download matches the list on screen rather than silently returning everything. Settings passes no filters, so its
  full-trip export is unchanged.
- [x] The CSV resolves `city` and `country` from the expense's itinerary leg. Previously it emitted a bare `leg_id`,
  which meant the file could not be read in a spreadsheet without joining a second export.
- [x] URL building lives in `buildExpenseExportHref` (`src/lib/expense-track-page.ts`) rather than inline in the
  component, matching the module's existing pure-helper pattern, with four tests covering no filters, all filters,
  `'all'` treated as unset, and one-sided date ranges.

Verified against the production build with real data: an unfiltered export parsed to exactly 1,300 rows with zero
parse errors and a resolved city on every row, `cat=food` returned 88, and a ten-day range returned 61.

## Phase 11 — Write-route input validation audit — COMPLETE

The two defects fixed in `PUT /api/expenses/[id]` during Phase 7 were a pattern, not one-offs. A scan of every route
that parses a request body and writes found four more with the same shape, and one false positive.

- [x] `PUT /api/cities/[id]` — the most serious. It ran `db.update(cities).set(body)` with the raw request body, no
  validation and, because cities are shared reference data, no user scoping. Any authenticated request could write
  any column on the dataset the whole app derives from — including `estimationSource` and `estimationId`, which would
  let a value falsely claim a provenance it does not have, and `id`, which would orphan every reference to the row.
  The project's guards against exactly that failure (the live-CSV guard, the deterministic methodology check, the
  rule that a modelled value must not be presented as an observed source price) all sit on the generation path; this
  endpoint walked past them. Now restricted to the 23 cost fields the dataset editor sends.
- [x] `PUT /api/itinerary/legs/[id]` — spread the raw body, so a request could set `userId` and move a leg to another
  account, or overwrite `intercityTransportCost` and `intercityTransportNote`, which the server derives from the
  transport rows rather than accepting from the client.
- [x] `PUT /api/fixed-costs/[id]` and `PUT /api/tags/[id]` — both wrote the raw body. The `WHERE` clause scopes the
  row to the caller, so another user's row is unreachable, but a body containing `userId` would still move the
  caller's own row to another account.
- [x] `POST /api/itinerary/snapshot` — **false positive.** It validates through `parseSnapshotImportRequest`, which
  applies zod schemas in `src/lib/snapshot-import.ts`. The scan missed it because the schema lives in a lib module.
  No change made.

Every schema uses `.strict()` rather than the default strip, so an unexpected field is refused with a message naming
it instead of being silently discarded. Adding a new editable field is then a deliberate act, which is the
fail-closed behaviour this project asks for.

Verified against a production build. Each route refuses a hostile body by name — `Unrecognized keys:
"estimationSource", "estimationId", "id", "name"` — while legitimate edits still succeed and leave sibling fields
untouched. Six regression tests in `src/lib/write-route-validation.test.ts` cover provenance forgery, identity
rewriting, empty updates, cross-user reassignment, and the legitimate paths. Suite is 52 files / 239 tests.

Verification generated real writes, so the database was restored from backup afterwards and confirmed byte-identical
across all 21 tables.

## Phase 12 — Wise CSV import rate waterfall — COMPLETE

Importing a Wise CSV resolved exchange rates one at a time. Each cache miss awaited its own HTTPS request to
Frankfurter inside a sequential `for` loop, so a cold import cost one round trip per distinct currency and date in
the file, serialised.

Measured on the 408-row sample with `exchange_rates` emptied before each run, so all three runs were identical:

| Implementation | Cold preview | Rate requests |
| --- | --- | --- |
| Sequential (baseline) | **81.08 s** | 150 |
| Prefetch, both currencies per row | 13.53 s | 208 |
| Prefetch, resolver's primary currency | **6.96 s** | **150** |

- [x] Rates are collected up front and fetched with `runWithConcurrency` at eight in flight, reusing the helper
  already written for bulk transport estimation rather than adding another one. Frankfurter is a small free service,
  so the limit is deliberate.
- [x] The prefetch mirrors the resolver's first choice — the source currency when a row has one, the target currency
  otherwise — rather than fetching both for every row. The first attempt fetched both and issued 208 requests, 39%
  more than the sequential version needed, for rates most rows never used. Narrowing it brought the count back to
  exactly 150 and was also faster.
- [x] Behaviour is unchanged. All **326 importable rows produce identical AUD amounts** against output captured from
  the original implementation, with the same 408 total, 326 to import, 77 skipped and 0 duplicates.
- [x] Failure still fails closed: an unresolvable rate leaves `amountAud` null rather than substituting a plausible
  value, which the dashboard already excludes rather than treating as zero.
- [x] Four regression tests in `src/lib/wise-import.test.ts` cover fetching each currency and date once across many
  rows, issuing requests concurrently rather than serially, skipping lookups for rows already in AUD, and leaving a
  row unresolved when the lookup fails.

`getExchangeRate` still writes each rate to `exchange_rates`, so a second import over overlapping dates remains
cheap; the improvement is to the first, cold import, which is the one a user actually waits on.

Not changed, and worth recording as known: the route still runs one `SELECT` per parsed row for the duplicate check
and inserts rows one at a time without a surrounding transaction. Both are cheap relative to the network waterfall
that dominated, and neither showed up as a problem once the rates were parallel.

## Phase 13 — Atomic snapshot import — COMPLETE

Importing a plan snapshot replaces the itinerary. It detaches every expense from its leg, deletes all itinerary legs
and all fixed costs, then rebuilds from the snapshot. Those writes ran as separate statements, and on better-sqlite3
each one commits immediately, so a failure anywhere in the rebuild was unrecoverable.

- [x] Wrapped the whole replacement in one `db.transaction((tx) => ...)`, matching the idiom already used by
  `src/app/api/itinerary/legs/[id]/route.ts`. The callback is synchronous because the better-sqlite3 driver requires
  it; `.run()` and `.all()` replace `await`.
- [x] Moved the traveller-count write below the transaction so a rejected import cannot leave the group size changed.
- [x] Left `resolveMissingCities` outside and before the transaction on purpose. Countries and cities it creates are
  additive dataset rows rather than user itinerary state, and keeping them on a failed import avoids paying for the
  same LLM generation twice.
- [x] Added `src/lib/snapshot-import-atomicity.test.ts` — four tests driving the real route against a temporary
  database, injecting a failure partway through the rebuild via `getIntercityTransportTotal`.

The tests were confirmed to fail against the pre-fix route rather than merely passing against the new one. Reverting
the route produced exactly the data loss the change prevents:

| Assertion | Old behaviour | Fixed |
| --- | --- | --- |
| Itinerary survives a failed import | `expected [ 905 ] to deeply equal [ 901, 902 ]` — both legs destroyed, one half-inserted orphan left | passes |
| Expenses stay attached to their legs | `expected null to be 901` — every expense orphaned | passes |
| Traveller count unchanged on rejection | `expected 3 to be 2` | passes |
| Successful import still replaces everything | passes | passes |

The fourth row matters as much as the others: the happy path passed both before and after, so the change is a
rollback guarantee rather than an alteration of import behaviour.

- [x] Documented a build-blocking operational trap found during verification. `scripts/start-next-production.mjs`
  forwards its child's exit to the parent but not the reverse, so stopping only the `npm start` wrapper orphans
  `.next/standalone/server.js`. It keeps holding `.next/standalone`, and the next `npm run build` blocks while
  cleaning that directory, emitting no output rather than an error. Recorded in `CLAUDE.md`. The launcher itself is
  unchanged; forwarding signals to the child would fix it at the source.

Verification: TypeScript, 54 files / 247 tests, production build, `methodology:v1.1:check` with the live CSV hash
unchanged, and the memory mirror.

## Phase 14 — Atomic Wise CSV import — COMPLETE

Carried over from Phase 12, where the per-row duplicate `SELECT` and the unbatched inserts were recorded as known but
not dominant. Measured, that judgement was right and the performance case for changing them is weak. The change was
made for atomicity instead.

- [x] Replaced one `SELECT` per parsed row with a chunked `inArray` lookup. `wise_txn_id` carries a UNIQUE index, so
  the whole upload is checked in a handful of statements. Chunked at 400 because the bind-parameter cap is 999 on
  older SQLite builds and an upload has no fixed size.
- [x] Wrapped the inserts in one `db.transaction`, in chunks of 50.
- [x] Added `src/lib/csv-import-route.test.ts` — six tests driving the real route against a temporary database.

### Measured, on a temporary database with 1,300 existing expenses and 326 rows to import

| Path | Duplicate lookup | Insert | Total |
| --- | --- | --- | --- |
| Per-row | 15–30 ms | 52 ms | **68–83 ms** |
| Batched plus one transaction | 1 ms | 12 ms | **13–15 ms** |

Roughly five times faster, and immaterial: about 68 ms against a real import of some seven seconds, under 1%. The
reason 326 separate inserts cost only 52 ms is that the database runs `synchronous = NORMAL` under WAL, so commits do
not fsync individually. The expectation that unbatched inserts would be slow was wrong, and the benchmark caught it.

### Two premises corrected while writing the tests

- Repeats *within* one upload do not violate the UNIQUE index. `prepareWiseExpenses` groups by transaction id and sums
  the amounts, because Wise splits some transactions across several lines. The first draft of both the code comment
  and the tests claimed otherwise. There is now a test pinning the collapsing behaviour instead.
- A malformed date does not violate `NOT NULL` either: `normalizeDate` returns an empty string, which SQLite accepts.

The reachable trigger is the check-then-act race. The duplicate check is a read followed by a write, so an overlapping
import can commit between the two and the UNIQUE index then rejects a row partway through this one. Against the
pre-fix route the test reports `expected [ 'e-1', 'e-2', 'e-3', 'kept-1' ] to deeply equal [ 'e-3', 'kept-1' ]` — two
rows committed, then an error returned, with no way for the caller to know how much landed. The other five tests pass
against both routes, which is what establishes that the batched lookup returns exactly what per-row returned,
chunk boundaries included.

Verification: TypeScript, 55 files / 253 tests, production build, `methodology:v1.1:check` with the live CSV hash
unchanged, and the memory mirror.

## Phase 15 — Build guard for a surviving production server — COMPLETE

- [x] Added `process.on('exit')` and signal handling to `scripts/start-next-production.mjs` so the launcher stops its
  child. Correct, and **not** the fix — measured against the failing scenario it changes nothing, because stopping a
  background task kills the shell rather than the process tree, so the launcher is never signalled.
- [x] Added the `prebuild` guard `scripts/prepare-next-build.mjs`, which probes `.next/standalone` with the same
  rename the build is about to attempt and fails immediately when it is held.

| Condition | Before | After |
| --- | --- | --- |
| Server still running | build hangs 10+ minutes, empty log | exits 1 in under a second, names the cause and how to find the process |
| No server running | build runs | probe is a silent no-op, build runs |

Verification: 55 files / 253 tests, production build, memory mirror.

## Phase 16 — One dashboard read — COMPLETE

`/api/dashboard/summary`, `/api/dashboard/planned-vs-actual` and `/api/dashboard/burn-rate` each read the same rows —
the user's legs and leg transports, every city, every country, the user's expenses. Rendering the dashboard therefore
loaded the same 1,300 expense rows three times.

- [x] Extracted the shared read and the three calculations into `src/lib/dashboard-data.ts`.
- [x] Added `GET /api/dashboard`, which loads once and returns all three payloads.
- [x] Pointed `src/app/page.tsx` at it: one request instead of three.
- [x] The three endpoints remain, unchanged in shape, as thin wrappers over the same builders.

| Measure | Before | After |
| --- | --- | --- |
| Dashboard data load | 34.5 ms (three in parallel) | **18.4 ms** (one request) |
| Reads of the expense table per page load | 3 | **1** |

Correctness was checked by capturing all three payloads from the running production build before the change and
comparing after: the three individual endpoints are byte-identical, and each section of the combined response is
byte-identical to the endpoint it replaces. Six comparisons, all equal. The dashboard was then re-verified in an
authenticated browser session — 32 country bars, 7 category bars, 3 burn lines with 21 country reference areas, the
staggered country strip, and unchanged stat values.

One source-text test moved with the code, for the same reason as the chart split: `planner-city-picker-ui.test.ts`
asserts the country-block calculation by reading a file, and that calculation now lives in the shared module.

Verification: TypeScript, 55 files / 253 tests, production build, authenticated performance harness.

## Phase 17 - Server-rendered dashboard - COMPLETE

The carried-forward item was gated on "the Step 2 harness showing a real gap; it currently does not." That gate was
measuring the wrong thing. The harness times the route shell and the API separately - 10 ms and 18 ms - and never sees
the serial wait between them.

Measured in the browser on a production build, before the change:

| Event | Time |
| --- | --- |
| HTML received (27,192 bytes, carrying no data) | ~7 ms |
| DOMContentLoaded | 388 ms |
| load | 551 ms |
| **dashboard request starts** | **569 ms** |
| data available | 603 ms |

The request could not start earlier: it lives in a `useEffect`, so it waits for the bundle to download, parse and
mount. The query was never the cost.

- [x] `src/app/page.tsx` is now a server component that loads through `loadDashboardInputs` and passes the result to
  `src/app/DashboardClient.tsx`.
- [x] The mount-time refresh is kept but gated on a module-scope flag, so a full page load does not refetch data the
  server just rendered, while a client-side navigation back to the dashboard still does - Next's client router can
  serve a cached payload for a dynamic route, so that path must not trust its props.

| Measure | Before | After |
| --- | --- | --- |
| Data available to render | 603 ms | **60 ms** |
| Dashboard fetches on a full page load | 1 (blocking) | **0** |
| Dashboard fetches returning by client-side nav | 1 | 1 (freshness preserved) |
| HTML on the wire | ~27 kB decoded, no data | 21.5 kB gzipped, 172 kB decoded, complete |

Verified in an authenticated browser session across both paths - full load and client-side return - with identical
rendering each time: 32 country bars, 7 category bars, 3 burn lines with 21 country reference areas, the staggered
country strip, and unchanged stat values.

`/` is now marked dynamic rather than static in the build output, which is correct: the response is per-user and must
not be cached across sessions. Route JavaScript is unchanged at 144 kB.

Not done: the same treatment for `/track`, `/dataset` and `/settings`.

**1 October 2026 correction:** `/track` was already server-rendered at the start of the performance follow-up.
Dataset and settings server rendering is now complete and verified in the follow-up above.

Verification: TypeScript, `next lint` clean, 55 files / 253 tests, production build, authenticated performance
harness.

## Definition of done

- [x] The existing 121-city v1 CSV is unchanged.
- [x] v6.1 cannot be activated in the product.
- [x] v6.1 history remains available through its branch and immutable tag.
- [x] New cities default to one-call v1.1 generation.
- [x] v1.1 uses the exact v1 formulas with deterministic server-side arithmetic and FX.
- [x] Explicit v1 rollback remains operational.
- [x] All current planner fields remain supported.
- [x] Provider, model, reasoning, anchors, formula, and FX provenance survive persistence and UI display; focused API
  persistence regressions pass and the owner-key smoke is complete.
- [x] No holdout, new methodology collection, lived-spending benchmark, coefficient change, or existing-city migration occurred.
- [x] The tracked active product branch contains none of the v5/v6 experiment bloat; verified local copies are
  quarantined outside the repository and are not part of the branch.Verification checkpoint: TypeScript, lint, production build, 63 Vitest files / 344 tests, memory mirror and v1.1
guard pass. Isolated production auth setup and three browser regressions pass. An authenticated production
model-refresh request returns 60 current OpenRouter suggestions including GPT-6 Luna. Live Chrome confirms the
OpenAI GPT-6 Luna / Maximum default and 78 models from the keyed provider API; generation is still being checked.
