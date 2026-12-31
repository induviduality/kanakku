## 2026-12-25 — Classic UI foundation and incremental extraction

**Decision:** Register Classic as the sole active design through a lightweight typed design context. Keep auth, idle logout, period, toast and router orchestration in the existing app shell; extract just the visual layout and backdrop behind the design contract. Apply the Classic token scope on the HTML root so Radix portals inherit it, keeping the previous unscoped root as the fallback for standalone consumers. Move Classic body styles into its design folder and retain the shared CSS reset and existing utility/component cascade. Preserve both legacy solid and existing `kk` button variants while migrating callers to typed atoms, because unifying their appearance now would change Classic.

**Validation:** A0 baseline and A1 checks in `docs/plans/classic-ui-baseline.md`. Future design selection, date-picker changes, broader atom extraction and generalized templates are subsequent work.

**Follow-up (A2):** Shared dialog and meter primitives use explicit Classic variants because the existing overlay sizes, animation timing, meter thresholds and geometry differ. Keep those variants during consolidation. FormField extracts exactly matching markup and labeling; retain special fields and their behaviors at the consuming feature. Shared collection controls accept controlled values and callbacks, leaving URL/query/mutation state at feature level.

**Follow-up (A3/A4):** Templates supply header/heading and body slots without adding visual wrappers. Reuse form/controller implementations where payload and interaction contracts match; retain existing inline versus page optional fields and budget recurrence selection differences (including different existing monthly RRULE strings). Preserve the separate split share row layouts and validation behavior while sharing settlement unlink, financial amounts and period scoping. Keep old import paths as forwarding exports while callers and tests transition to shared and feature folders.

## 2026-12-24 — Disposable branch previews and explicit remote deployment

**Context:** Owner wants to compare non-master designs on the Pi, using real APIs with synthetic data, and deliberately deploy either master or an experimental branch without SSHing manually. Pushing a partial master commit must not deploy it.

**Decision:** Add a trusted Compose preview overlay and branch-specific script. Each `up` builds the requested branch before deleting only its isolated preview volumes, migrates a fresh DB, seeds once, then starts the real API with `DEV_MODE=false` and normal auth. No production env is copied, no reverse proxy network is shared, and the merged project/volume/network model is checked before cleanup. Use one API worker and disable LLM processing for previews. The existing dev startup reseed deletes fixture users and can race across workers; explicit one-shot seeding avoids this and the known missing cascade FKs when starting with a fresh DB.

**Remote control:** A GitHub-hosted, workflow_dispatch-only job in a separate private control repo joins Tailscale temporarily and invokes an allowlisted SSH forced command on the Pi. Do not install a self-hosted runner on the public app repo, expose a public webhook, or poll Git. The production wrapper requires a clean master checkout, an existing Compose stack, and a fast-forward; the unchanged redeploy script retains production volumes.

**Affects:** `infra/scripts/preview.sh`, `deploy.sh`, `deploy-ssh.sh`, `infra/docker-compose.preview.yml`, `infra/Caddyfile.preview`, `infra/github-actions/` and `docs/preview-deployments.md`.

## Production lifecycle operations

Expose production status, stop, start and redeploy as explicit manual operations with an all/API/frontend scope. API includes the worker. Stop and start act on existing containers to preserve production volumes and allow the same stack to resume. Only redeploy fetches master and invokes the existing app image rebuild script. All scopes refer to the configured production Compose project.

## 2026-09-04 — Earmarks: declarative soft cash reservations, dashboard available cash, and piggy bank direct funding

**Context:** User requested an "Earmarks" feature allowing specific amounts of money to be earmarked for purposes (e.g. emergency fund, vacation, savings goals) without moving money or recording transactions. Key constraints and rules agreed:
1. Total earmarked must be ≤ total cash in hand (sum of all non-liability account balances). Enforced globally on create/update (422 if exceeded).
2. Earmarks do NOT reduce displayed account balances (to prevent confusion with real bank statements); instead, full balance is shown, with earmarked and available cash amounts displayed as additional subtitle information on the dashboard hero and tagged accounts.
3. Earmarks do NOT couple with or block budgets or transactions; overcommit due to post-earmark spending is detected on read as a warning banner, never blocking transactions.
4. Account linking is optional and single-account (0 or 1), acting as an informational tag without per-account hard caps.
5. Piggy bank integration: an earmark can optionally link to a piggy bank, directly contributing to its progress (`current_amount = from_transactions + from_earmarks`) without needing transfer transactions.
6. All balances and totals are computed on read without cached counters to eliminate drift.

**Decision:**
- Model: `Earmark` table (`id`, `user_id`, `name`, `amount`, `currency`, `account_id` nullable FK, `piggy_bank_id` nullable FK, `icon`, `color`, `notes`, `is_active`, timestamps, `deleted_at`).
- Alembic Migration `0031_earmarks.py`.
- Services: `earmark_balance.py` (`sum_all`, `sum_by_piggy_bank`, `earmark_names_by_account`) and updated `piggy_bank_balance.py` (`compute_breakdowns`, `compute_breakdown`).
- Routers: `earmarks.py` (CRUD, `toggle`, `restore`), updated `dashboard.py` (`total_earmarked`, `available_cash`, `is_overcommitted`, `earmarks_summary`, and `earmark_names` per account), updated `piggy_banks.py` (includes breakdown from transactions vs earmarks).
- Frontend: `api/earmarks.ts`, `components/earmarks/EarmarkDrawer.tsx`, `pages/Earmarks.tsx`, `pages/Dashboard.tsx`, `pages/PiggyBankDetail.tsx`, `components/drawers/PiggyBankDrawer.tsx`, `components/drawers/AccountDrawer.tsx`, routes & navigation updated.
- Tests: `backend/tests/test_earmarks.py` covering CRUD, constraints, currency validation, liability account rejection, toggle, restore, and piggy bank/dashboard integration.

**Affects:** `backend/app/models/earmark.py`, `backend/alembic/versions/0031_earmarks.py`, `backend/app/services/earmark_balance.py`, `backend/app/services/piggy_bank_balance.py`, `backend/app/routers/earmarks.py`, `backend/app/routers/dashboard.py`, `backend/app/routers/piggy_banks.py`, `backend/app/dev_seed.py`, `backend/tests/test_earmarks.py`, `frontend/src/api/earmarks.ts`, `frontend/src/pages/Earmarks.tsx`, `frontend/src/components/earmarks/EarmarkDrawer.tsx`, `frontend/src/pages/Dashboard.tsx`, `frontend/src/pages/PiggyBankDetail.tsx`, `frontend/src/components/drawers/AccountDrawer.tsx`, `frontend/src/components/drawers/PiggyBankDrawer.tsx`, `frontend/src/router.tsx`, `frontend/src/components/nav/SideNav.tsx`, `frontend/src/components/MobileNav.tsx`.

## 2026-07-31 — Bug #17: block split-linked transaction deletes with a modal, not a toast

**Context:** Fable review 2026-07-12 (01-bugs #17) — deleting an expense or settlement transaction that's linked into a split silently corrupted the split (total no longer matches shares, `paid_amount` counts a gone transaction). The review's own account-deletion precedent (`accounts.py:148-179`) blocks with a 409 + specific message. User explicitly asked that this be surfaced as a modal.

**Decision:** Backend 409s (message: "Transaction is linked to a split. Unlink it from the split before deleting.") checking both `SplitExpense.transaction_id` and `SplitShareSettlement.transaction_id` — covers both link directions (expense side and settlement/payment side) the review called out. Frontend: added a new shared `InfoDialog` (single "OK" button, distinct from the existing two-button `ConfirmDialog`) plus a `getErrorDetail()` helper that reads a failed `Response`'s JSON `detail` field, with a generic fallback string if the body isn't shaped as expected. Wired into the two places a transaction delete can be triggered (`Transactions.tsx`, `Disputes.tsx`'s duplicate-resolution flow) — both still fall back to the pre-existing generic toast for non-409 errors, so this doesn't touch the rest of the just-finished toast/confirm sweep.

**Why a modal instead of extending the toast:** the 2026-07-31 toast sweep's rule was "every mutation gets a toast" for pass/fail visibility, which is right for routine errors. This case is different — the message is actionable ("go unlink it first") and worth the user actually reading and dismissing, not a 4-second auto-expiring toast easy to miss. Scoped narrowly: only this specific 409 case uses the modal; every other delete-failure path still uses the toast.

**Affects:** `backend/app/routers/transactions.py` (`delete_transaction`), `backend/tests/test_transactions.py` (new regression test), `frontend/src/components/InfoDialog.tsx` (new), `frontend/src/lib/api-client.ts` (`getErrorDetail`), `frontend/src/pages/Transactions.tsx`, `frontend/src/pages/Disputes.tsx`. No migration. Not run against a real DB this session (no local Postgres); `bun run build` clean.

## 2026-07-31 — Perf review §1: batch `GET /transactions` per-row queries, not one aggregated join

**Context:** Fable review 2026-07-12 (04-nfr-performance §1) flagged `_to_response` (transactions.py) issuing 6 sequential queries per listed transaction — a 100-row page costs ~610 round trips (~300-600ms on the Pi 5 target). User confirmed working through the review's items one at a time, starting here since it's the highest-impact item at their real scale (~300 tx/month).

**Decision:** Replaced the 6 per-row helper functions with one `_to_responses_batch(items, session)` that runs 6 `IN (:page_ids)` queries per *page* (one per join table/relation) and assembles each response from in-memory dicts — matches the review's own suggested fix shape. `_to_response`, used by the 3 single-item endpoints (get/create/patch), is now a 1-item call into the same batch function rather than a separate implementation, so single-item and list responses are guaranteed to compute identically (no drift between the two paths) — this was an explicit ask from the user before proceeding.

**Alternative considered — one aggregated query via `LEFT JOIN` + `array_agg`:** rejected. Joining transactions to 4 junction tables (categories/tags/budgets/piggy contributions) simultaneously fans out rows before aggregation (2 categories × 3 tags = 6 joined rows per transaction), forcing `DISTINCT` aggregates or per-relation lateral subqueries to avoid double-counting — same number of logical scans as the batched-queries approach, but harder to read and easy to get subtly wrong. The round-trip saving (6→1 per page) is ~3-5ms on a Pi, not worth trading for that complexity risk at this scale.

**Affects:** `backend/app/routers/transactions.py` (`_to_responses_batch`, `_to_response`, `list_transactions`, `patch_transaction`'s inline existing-join fetches). No schema change, no migration. `py_compile` + import-resolution clean; not run against a real DB this session (no local Postgres). `list_splits`' identical N+1 shape (review's own note, splits.py:693-714) deliberately left for a follow-up task.

## 2026-07-31 — UI-wide sweep: confirm-before-delete + toast-on-mutation everywhere

**Context:** User asked for a full skim of the frontend to enforce two rules everywhere: (1) every delete action shows an "are you sure?" confirmation first, and (2) every create/update/delete surfaces a toast on both success and failure — no action fires silently, no error is swallowed. An Explore-agent audit of the whole `frontend/src` tree found the toast system (`lib/toast.tsx`, Radix-based, `default`/`error` variants only) and `ConfirmDialog` component already existed and were used consistently in some pages (Tags, Categories, Disputes, ImportReview's core mutations) but were inconsistently applied elsewhere.

**Decision:** Rather than adding a new abstraction (e.g. a wrapping mutation hook), extended the existing per-call pattern (`try/catch` + `toast(...)` for `mutateAsync`, `{ onSuccess, onError }` callbacks for `.mutate`) into every gap found, file by file: Accounts (account + payment method CRUD), Payees, Budgets (+ create/delete), AccountDrawer's status toggle, all PiggyBank surfaces (list, detail, drawer, create/edit form), Transactions (delete + inline description patch), Subscriptions (+ its create/edit form), the whole Splits surface (Splits/SplitsAll list delete, SplitDrawer/SplitDetail settle/forgive/edit/reset/delete, SplitForm create/update, inline payee creation), Reports/ReportDashboard (dashboard and widget create/delete, plus widget drag-layout save errors), and the remaining gaps in ImportReview. Added missing `ConfirmDialog`s for actions that previously fired immediately: SplitDrawer/SplitDetail's "unlink settlement" (×), ReportDashboard's widget delete and Reports' dashboard delete, ImportReview's bulk "Reject" and duplicate-resolution "Replace existing" (soft-deletes a matched transaction), and Disputes' "keep this one" duplicate-resolution card (previously relied on descriptive modal text alone with no secondary confirmation step).

**Kept deliberately unstyled/minimal:** no new toast variant for "success" — reused the existing `default` variant rather than adding a green/positive one, to avoid touching the toast component's visual design as part of a behavior-only sweep.

**Affects:** ~20 frontend files across `pages/`, `components/drawers/`, and `components/SplitForm.tsx`. No backend changes. `bun run build` clean, zero new TypeScript errors. Not browser-verified end-to-end given the sweep's breadth — worth a spot-check of a few flows (delete an account, reject import records, unlink a split settlement) before considering this fully verified.

## 2026-07-24 — Credit cards §5: seed existing card debt via opening_balance on liability accounts (approach (a), code-only)

**Context:** Fable review 2026-07-12 (05-credit-cards §5). You couldn't represent "I already owe ₹8,000 on this card when I start using Kanakku": an application guard in `transactions.py` blocked `opening_balance` on credit_card/loan accounts, and `compute_balances` treated opening_balance as a credit. User chose approach (a) — allow it, treated as a debit — after confirming the exact behavior. Verified there is **no DB-level constraint** enforcing the ban (grep of migrations), so this is entirely code — no migration, fully reversible.

**Decision:** (1) Removed the `opening_balance`-on-liability guard from both `create_transaction` and `patch_transaction` (kept the one-opening_balance-per-account uniqueness rule). (2) `compute_balances` now joins `Account` and, via a CASE, counts an `opening_balance` on a liability account as **−amount** (a debit) while keeping it +amount on asset accounts — the only sign change; opening_balance stays excluded from income/expense/net flow reports everywhere else. The user enters the outstanding as a **positive** number; the sign is applied by account type. (3) Frontend account-create form relabels the field to "Current outstanding" (with helper copy) for credit_card/loan; `AccountDrawer`'s detail row shows "Opening outstanding". `create_account` already inserted an opening_balance transaction for a nonzero starting value regardless of type, so with the sign flip a card created with outstanding 8000 now reads −₹8,000 ("₹8,000 due"). (4) Centralized liability set (`LIABILITY_ACCOUNT_TYPES` on the Account model) reused by `compute_balances`. (5) Spec: updated `docs/CLAUDE.md`'s opening_balance principle — supersedes the earlier "banned on liability accounts" rule.

**Alternatives considered:**
- Approach (b): keep the ban, seed via a reserved "Opening debt" expense in an excluded category — rejected by user; (a) keeps a single seeding concept and, since there was no DB constraint, needs no migration and no category-exclusion plumbing.
- Enter the outstanding as a signed negative number — rejected by user in favour of the more intuitive positive-outstanding convention.

**Affects:** `backend/app/services/account_balance.py`, `backend/app/routers/transactions.py`, `backend/app/dev_seed.py` (new `TXN_OB_CREDIT` scenario), `backend/tests/test_accounts.py` (2 new tests), `frontend/src/pages/Accounts.tsx`, `frontend/src/components/drawers/AccountDrawer.tsx`, `docs/CLAUDE.md`.

## 2026-07-24 — Credit cards §3.3: import records can be retyped to `transfer` (card-bill payments) + a matching hint

**Context:** Fable review 2026-07-12 (05-credit-cards §3.3). A credit-card bill paid from a bank account arrives on the *bank* statement as a plain debit → imported as an `expense` → the spend is double-counted (once at swipe on the card, once at payment from the bank). The import review type dropdown only offered expense/income/opening_balance, so there was no way to model the payment correctly as a transfer at review time. User chose the fuller option: minimum retype-to-transfer **plus** a matching hint.

**Decision:** Backend `_record_to_transaction` now maps `type: "transfer"` and reads a `to_account_id` from parsed_json, building a real transfer Transaction (source = batch account, destination = the liability account). The destination is validated against the user's own live account ids (new `_user_account_ids` helper, passed into both `confirm_records` and `replace_existing`); a missing/invalid/self destination marks the record `failed` with a reason (consistent with review bug #6's failed-record surface) rather than importing a broken row. New `GET /imports/{batch_id}/transfer-suggestions`: for a batch imported into a liquid (non-liability) account, it matches each pending bank debit against a recent *credit* (income transaction) on any credit_card/loan account of the same amount within ±5 days, returning `{record_id, to_account_id, to_account_name, matched_transaction_id}`. Frontend `ImportReview`: the type dropdown gained `transfer` with a destination-account picker (accounts minus the source); the non-edit chip shows `→ <dest>`; and matched pending expense rows show a one-click `↔ Transfer to <card>?` action that retypes the record. Centralized the liability-type set as `LIABILITY_ACCOUNT_TYPES` on the Account model (was a private `_LIABILITY_TYPES` in transactions.py; imports.py needed it too).

**Known caveat (documented, not auto-handled — matches the chosen "hint only" scope):** if the user *also* imported the card statement's "payment received" line as income on the card, accepting the transfer hint double-credits the card (income + transfer-in). The canonical model records the bill payment only as the transfer, so that income line should be rejected. Auto-resolving it was out of scope for a hint; the suggestion carries `matched_transaction_id` if we later want to offer removing it.

**Alternatives considered:**
- Only the minimum retype (no hint) — rejected by user in favour of the matching hint.
- Auto-delete the matched card income credit on accepting the hint — deferred; too aggressive a side effect for a one-click hint, and the double-count only arises if the card statement was separately imported.

**Affects:** `backend/app/models/account.py` (`LIABILITY_ACCOUNT_TYPES`), `backend/app/routers/imports.py`, `backend/app/routers/transactions.py`, `backend/tests/test_imports.py` (3 new tests), `frontend/src/api/imports.ts`, `frontend/src/pages/ImportReview.tsx`, `frontend/src/test/handlers.ts`.

## 2026-07-24 — Credit cards §4: readable liability balances (shared formatter) + dashboard hero split into Net Worth / Cash / Owed

**Context:** Fable review 2026-07-12 (05-credit-cards §4). With computed balances (D-002), a credit_card/loan account carries a *negative* balance whose magnitude is the amount owed. The UI rendered that as a bare `-₹12,450` on account cards, the drawer, and the dashboard, and the dashboard hero's single "Total Balance" silently netted card debt against cash. User selected this workstream (UI-only, no schema change).

**Decision:** New shared `frontend/src/lib/balance.ts` (`isLiability`, `formatAccountBalance`, `TONE_CLASS`, `LIABILITY_TYPES`). For liability accounts it frames the balance as `₹12,450 due` (owe, negative tone) / `₹0 · cleared` (neutral) / `₹500 credit` (overpayment, positive tone); asset accounts keep the plain signed figure. Wired into `AccountDrawer` (hero label switches to "Amount owed" for liabilities), the `Accounts` list rows, and the dashboard account-balance cards. The dashboard hero `BalanceCard` now shows **Net Worth** (the netted `total_balance`, unchanged) large, with **Cash** (Σ non-liability balances) and **Owed** (−Σ liability balances, floored at 0) broken out below — all computed client-side from `account_balances`, which already carries `type`, so no backend change.

**Alternatives considered:**
- A backend field for cash/owed/net-worth split — unnecessary; `account_balances` already returns per-account `type` + `balance`, so the split is a pure client aggregate.

**Affects:** `frontend/src/lib/balance.ts` (new), `frontend/src/components/drawers/AccountDrawer.tsx`, `frontend/src/pages/Accounts.tsx`, `frontend/src/pages/Dashboard.tsx`, `frontend/src/pages/Dashboard.test.tsx` (label "Total Balance" → "Net Worth").

## 2026-07-23 — Logout: single `useLogout()` hook, ProfileMenu (desktop) + MobileNav More sheet (mobile); discovered missing user_id FK constraints while re-testing

**Context:** Fable review (2026-07-12 #10) — `POST /auth/logout` existed but nothing on the frontend called it; no sign-out control anywhere. User asked for a logout button near a profile icon (desktop), hidden away in mobile.

**Decision:** New `useLogout()` in `api/auth.ts` — clears local auth state and navigates to `/login` *immediately*, then best-effort fires `POST /auth/logout` (a slow/failed revoke call must never delay the user actually being signed out; same principle as the idle-logout hook, which now calls this same hook instead of duplicating the logic). New `components/nav/ProfileMenu.tsx` — a small Radix `Popover` (matching `PeriodPicker`'s existing pattern) triggered by a circular profile-icon button, containing a single "Log out" action; mounted in `TopNav.tsx` with `hidden md:flex` (desktop only). `MobileNav.tsx`'s existing "More" bottom-sheet gained a "Log out" tile below the link grid, visually distinguished (negative/red) since it's a destructive action, not a nav link.

**Also found while re-validating in the browser:** re-enabling `DEV_MODE` a second time (to test this) crashed the API on startup — `dev_seed.py`'s reset (`DELETE FROM users WHERE id = USER_ID`, relying on `ON DELETE CASCADE` to clear every owned row) silently failed to cascade, leaving orphaned `accounts` rows that collided on the next insert. Root cause: verified via `information_schema` that `accounts`, `transactions`, `splits`, `payees`, `categories`, `budgets`, `piggy_banks`, `subscriptions`, `tags`, `import_batches`, and `user_settings` all declare `ForeignKey("users.id", ondelete="CASCADE")` in the SQLAlchemy models, but **none of those constraints actually exist in the database** (only `sessions` and `invite_tokens` do) — a real, pre-existing gap against the project's "constraints enforced at both application AND database level" principle, unrelated to this task's scope. Restored the app by reverting `DEV_MODE`, then manually deleted the orphaned dev-seed rows (dependency-ordered, respecting each table's actual `RESTRICT`/`CASCADE` rules) — confirmed zero impact on real user data (`admin@example.com`, `kanakku-ui-test@example.com` row counts unchanged throughout). Logged as a deferred follow-up in `docs/todo.md` rather than fixed now, per explicit user decision — the fix needs its own migration and orphan-check, out of scope for a logout button.

**Affects:** `frontend/src/api/auth.ts`, `frontend/src/lib/useIdleLogout.ts`, `frontend/src/components/nav/ProfileMenu.tsx` (new), `frontend/src/components/nav/TopNav.tsx`, `frontend/src/components/MobileNav.tsx`, `docs/todo.md` (new Known Issues entry)

## 2026-07-23 — Added frontend/.dockerignore: local .env.local was being baked into built images

**Context:** Discovered while browser-validating the bugs below: the frontend `Dockerfile` does `COPY . .` with no `.dockerignore`, so the developer's own `frontend/.env.local` (which sets `VITE_MOCK_API=true` for local `bun dev` — full UI development against MSW mock fixtures, no backend) got copied into the Docker build context and Vite picked it up, silently baking mock-mode into what's meant to be a real deployment image. The built container served fabricated fixture data (fake account/transaction IDs like `acc-1`) instead of hitting the real API — a real, ready-to-deploy production risk, found because it made a `docker compose build frontend` produce a bundle indistinguishable from prod at a glance but not actually talking to the backend.

**Decision:** Added `frontend/.dockerignore` excluding `node_modules`, `dist`, `coverage`, and all `.env*` files. Build-time config continues to arrive only through the explicit `ARG`/`ENV` values already declared in the Dockerfile (`VITE_DEV_MODE`, `VITE_DEV_EMAIL`, `VITE_DEV_PASSWORD`) — none of which include `VITE_MOCK_API`, so mock mode can no longer leak into a built image regardless of what's in a developer's local `.env.local`.

**Affects:** `frontend/.dockerignore` (new)

## 2026-07-23 — Import confirm: surface unparseable records via a new `failed` RecordStatus instead of silently dropping them

**Context:** Fable review (2026-07-12 #6) found `confirm_records` silently skipped any record `_record_to_transaction` couldn't parse (malformed date/amount, often introduced by the inline-edit UI writing free text into `parsed_json`) — no error, no toast, no count anywhere; the record just stayed invisible in the pending count forever.

**Decision:** `_record_to_transaction` now returns `(Transaction | None, reason: str | None)` instead of just `Transaction | None`. Added `RecordStatus.failed` (migration `0030`, `ALTER TYPE ... ADD VALUE`) — on parse failure, `confirm_records` sets the record's status to `failed` and stores the reason in `parsed_json['_import_error']` rather than leaving it `pending` with no trace. `replace_existing` (the single-record duplicate-resolve path) now builds the replacement transaction *before* soft-deleting the matched existing transaction(s), raising a 422 with the reason on failure instead of the previous bug where a parse failure left the user with neither the old transaction (soft-deleted) nor a new one. Frontend: `ImportReview.tsx` gained a fifth "Failed" tab showing the reason inline per record; editing a failed record's values now also flips its status back to `pending` (re-queuing it for the next Confirm click) since there's no separate "retry" action.

**Alternatives considered:**
- Return skipped-record info in the `POST /confirm` response body instead of a new status — considered, but a transient response is lost on refresh/navigation and doesn't give a durable place to see "what's still broken"; a real status persists and gets its own tab, matching how pending/duplicate/rejected already work.

**Affects:** `backend/app/routers/imports.py`, `backend/app/models/import_batch.py`, `backend/alembic/versions/0030_record_status_failed.py`, `frontend/src/api/imports.ts`, `frontend/src/pages/ImportReview.tsx`

## 2026-07-23 — Splits: unsettled splits are all-time; settled splits match every linked expense transaction's month

**Context:** Fable review (2026-07-12 #7/#8), sharpened by explicit user-specified semantics: a split created in Feb for a Jan expense that's still unpaid in July must keep showing up as unsettled in every period's view until it settles — debt doesn't expire just because the calendar page turned. Once settled, it should only appear in the period(s) matching its actual expense transaction date(s); for a multi-expense bundle split (e.g. a Jan expense + a Feb expense split together), that means the settled split shows in *both* Jan and Feb views, not just the earliest one. Separately, `SplitsAll.tsx` (the `/splits/pending` and `/splits/history` view-all pages) was still filtering/displaying by `split.created_at`, the same class of bug fixed in `Splits.tsx` on 2026-06-21 but missed on these pages.

**Decision:** Backend: `SplitResponse` gained `expense_dates: list[datetime]` — every linked expense transaction's own `transacted_at`, not just `min(dates)` (which `expense_date` still exposes, unchanged, for display). `_load_expense_ids_and_date` now returns all three. Frontend: both `Splits.tsx` and `SplitsAll.tsx` now compute visibility as `isUnsettled(split) ? true : split.expense_dates.some(d => dateInPeriod(d))` — pending splits ignore the period filter entirely (`/splits/pending` shows "All time" instead of the period badge, since it isn't period-scoped), settled/forgiven splits match any of their expense months. `SplitsAll`'s date display switched from `created_at` to `expense_date`, matching `Splits.tsx`'s existing `SplitCard`.

**Alternatives considered:**
- Keep a single `expense_date` (earliest) and only fix the pending-visibility rule — rejected per explicit user requirement that a multi-expense bundle split must appear in every one of its expense months once settled, which is impossible to derive from a single earliest-date field.

**Affects:** `backend/app/routers/splits.py` (`_load_expense_ids_and_date`, `_build_response`), `backend/app/schemas/split.py`, `frontend/src/api/splits.ts`, `frontend/src/pages/Splits.tsx`, `frontend/src/pages/SplitsAll.tsx`

## 2026-07-23 — Idle auto-logout after 20 minutes; AuthGuard mounted (was dead code)

**Context:** Fable review (2026-07-12 #9) found `AuthGuard` — built specifically to subscribe to auth-state changes and bounce to `/login` on a token clear (e.g. after a failed refresh) — was never imported anywhere outside its own test; route protection only ran once, in the router's `beforeLoad`, at navigation time. A refresh-token expiry mid-session left the UI silently frozen with dead buttons until the user happened to navigate. The user separately asked for an explicit inactivity timeout: sign out after 20 minutes with no interaction.

**Decision:** `AuthGuard` is now mounted in `AppLayout.tsx`, wrapping all non-guest routes (guest paths — `/login`, `/setup`, `/accept-invite` — are intentionally excluded, since `isAuthenticated()` is expected to be false there). New `useIdleLogout()` hook (`lib/useIdleLogout.ts`) listens for `mousedown`/`mousemove`/`keydown`/`wheel`/`touchstart`/`scroll` on `window`, resets a 20-minute timer on each, and on expiry calls `clearAuth()` (immediate, synchronous — the UI reacts via `AuthGuard`'s existing subscription) then best-effort fires `POST /auth/logout` to revoke the refresh token server-side (not awaited before clearing local state, so a slow/failed request never delays the actual sign-out). Both are mounted together in a small `AuthenticatedShell` wrapper so the idle timer only runs for authenticated routes.

**Alternatives considered:**
- Reset the idle timer from React Query's global activity (e.g. `onSuccess` of any query) instead of raw DOM events — rejected; a background poll (e.g. `refetchInterval` on the import batch/piggy bank endpoints) would count as "activity" even though the user stepped away, defeating the point of an idle timer.

**Affects:** `frontend/src/lib/useIdleLogout.ts` (new), `frontend/src/components/AppLayout.tsx`

## 2026-07-23 — Split edit (PUT): preserve partial-settlement amounts and forgiveness across delete-and-recreate

**Context:** Fable review (2026-07-12 #3) found that editing a split via `PUT /splits/{id}` — a delete-and-recreate operation — silently destroyed two things: (1) `SplitForm` never sent `forgiven_amount`, so any forgiveness set via the dedicated Forgive flow reset to zero on save; (2) the recreate step always inserted `SplitShareSettlement.amount = transaction.amount` (the full income transaction amount), inflating any partial settlement (set via `POST /settle {amount}`) back to full on every edit.

**Decision:** Backend: `update_split` now captures each existing settlement's `(transaction_id → amount)` up front, before the delete-and-recreate, and uses that captured amount (falling back to the transaction's full amount only for newly linked settlements) both for the pre-commit "paid + forgiven ≤ share amount" validation and for the recreated `SplitShareSettlement` rows. This preserves partial payments without changing the API shape (`settlement_transaction_ids` stays a plain UUID list — the schema already had no per-item amount field, and adding one was out of scope for this fix). Frontend: `SplitForm`'s `PayeeShare` gained a `forgivenAmount` field, pre-populated from `initialSplit` in edit mode, editable via a new "Forgiven amount" input on each payee card, validated against `settled + forgiven ≤ amount`, and included in the submit payload when > 0.

**Alternatives considered:**
- Redesign `settlement_transaction_ids` into a list of `{transaction_id, amount}` objects so PUT could accept explicit per-settlement amounts from the client — more correct long-term (matches the review's suggested fix) but a bigger schema change touching create/bundle too; deferred since preserving the pre-existing amount server-side fully closes the data-loss bug without any client changes to settlement handling.

**Affects:** `backend/app/routers/splits.py` (`update_split`), `frontend/src/components/SplitForm.tsx`

## 2026-07-23 — Piggy bank progress computed from contributions on read, not a cached column

**Context:** Fable review (2026-07-12 #4) found the same imperative-cache bug class as the 2026-07-11 account-balance fix (D-002-shaped): `PiggyBank.current_amount` was only updated by the piggy-bank router's own add/remove-contribution endpoints. `_sync_piggy_bank` in `transactions.py` — the path used by every transaction create/edit that links a "Savings Goal" — deletes and re-inserts `PiggyBankContribution` rows without ever touching `current_amount`, so linking a goal from the transaction form never moved its progress. Same drift on soft-deleting or amount-editing a linked transaction.

**Decision:** New `app/services/piggy_bank_balance.py` (mirrors `account_balance.py`'s pattern) with `compute_amount`/`compute_amounts`, summing `PiggyBankContribution.amount` joined to non-deleted `Transaction` rows. `piggy_banks.py`'s CRUD + contribution endpoints and `dashboard.py`'s `_piggy_banks_summary` now compute the live total instead of reading/writing the stored column; `is_completed` is derived from the same computed value at every read. Stopped mutating `pig.current_amount` anywhere (add_contribution/remove_contribution no longer `+=`/`-=` it). The `current_amount` column itself is left in place, unused/frozen, for a later migration to drop — same staged approach as the account-balance rewrite.

**Alternatives considered:**
- Patch `_sync_piggy_bank` to also adjust `current_amount` — fixes this one call site but leaves the imperative-cache design intact, so the next new mutation path (there have already been two: add/remove-contribution vs. transaction-form linking) can reintroduce the same bug.

**Affects:** `backend/app/services/piggy_bank_balance.py` (new), `backend/app/routers/piggy_banks.py`, `backend/app/routers/dashboard.py`

## 2026-07-08 — Credit cards: dropped `credit_card` from `PaymentMethodType`, kept only as an `AccountType`

**Context:** Credit cards were modeled two ways at once: `AccountType.credit_card` (a dedicated liability account, e.g. dev seed's "HDFC Credit Card") *and* `PaymentMethodType.credit_card` (a payment method nested under that same account, e.g. dev seed's "HDFC Credit ••9876"). The nested payment method was pure redundancy — the account already represents the card.

**Decision:** Removed `credit_card` from `PaymentMethodType` (now `debit_card` / `netbanking` / `upi` only). Migration `0029` drops the enum value: any `payment_methods` rows of that type are deleted (their transactions' `payment_method_id` nulled first), then the Postgres enum is recreated without the value. Frontend: `TransactionForm`'s payment-method selector already hides itself when `pmOptions` is empty, so no code change was needed there; `Accounts.tsx` and `AccountDrawer.tsx` now hide the "Payment methods" panel/toggle entirely for `credit_card`-type accounts, and the "Add payment method" type dropdown no longer offers `credit_card`. Also excluded `credit_card` accounts from the dashboard's per-account cash-flow chart (`_cashflow_by_account` in `dashboard.py`) — a card's outstanding balance is a fluctuating liability, not liquid cash flow — while leaving them in `account_balances` / net worth, where they still belong.

**Alternatives considered:**
- Keep `credit_card` as a payment-method type for "swiped in person" vs "online" distinction — rejected by the user; simpler to have no payment method at all under a credit-card account.

**Affects:** `backend/app/models/payment_method.py`, `backend/alembic/versions/0029_remove_credit_card_payment_method_type.py`, `backend/app/routers/dashboard.py`, `backend/app/routers/reports.py`, `backend/app/dev_seed.py`, `frontend/src/api/accounts.ts`, `frontend/src/pages/Accounts.tsx`, `frontend/src/components/drawers/AccountDrawer.tsx`.

## 2026-06-21 — Edit Split: Atomic PUT endpoint for safe updates

**Context:** The backend lacked an endpoint to edit a split and its shares in one go. Patching shares individually (via PATCH) is impossible when changing amounts because the total sum of shares must always equal the total expense; intermediate PATCH requests would violate this invariant.

**Decision:** Created a `PUT /splits/{split_id}` endpoint that accepts a `SplitCreate` payload. It atomically validates the new payload, deletes old split child rows (expenses, settlements, shares), inserts new ones, validates the invariant, and commits within a single database transaction. 

**Affects:** `backend/app/routers/splits.py`, `frontend/src/api/splits.ts`

## 2026-06-21 — Edit Split: Extracted SplitForm component

**Context:** The form logic for split creation was inside `CreateSplitDrawer.tsx` (as `CreateSplitForm`). To support editing without duplicating state management and rendering code, we needed to share this form.

**Decision:** Extracted the form to `SplitForm.tsx` as a reusable component. It accepts an optional `initialSplit` prop, switches query mutations between Create and Update, and excludes already split expenses/settlements from other splits while preserving the current split's own selection.

**Affects:** `frontend/src/components/SplitForm.tsx`, `frontend/src/components/drawers/CreateSplitDrawer.tsx`, `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-21 — Splits Bug Fixes: net expense calculation uses own share + payee forgiven amounts (BUG-1)

**Context:** BUG-1 noted that the net expense calculation was summing all shares' forgiven amounts, which is incorrect.

**Decision:** Net expense calculation updated to `own_share + forgiven_amounts_on_payee_shares` per FR-7.9.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-21 — Splits Bug Fixes: decimal values display convention (BUG-8)

**Context:** The user wanted to see decimals only if there is a paisa (non-zero decimal) value.

**Decision:** Formatter (`fmt` in `SplitDrawer.tsx` and `inr` in `CreateSplitDrawer.tsx`) set to `minimumFractionDigits: 0` and `maximumFractionDigits: 2`.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`, `frontend/src/components/drawers/CreateSplitDrawer.tsx`

## 2026-06-21 — Splits Bug Fixes: Settle/Forgive form validation and error handling (BUG-3)

**Context:** Settle/Forgive actions could fail silently or crash the frontend on backend error.

**Decision:** Added client-side validations to disable Confirm/Set buttons when invalid values are typed, and added try/catch blocks with inline error displays.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-21 — Splits revamp: balance indicator uses amber (bg-warning) for under-allocated, not red

**Context:** The design spec (2026-06-21-splits-revamp-design.md) says the balance progress bar in `CreateSplitDrawer` should be "red when over or under" the total. The implementation plan code uses `bg-warning` (amber) when under-allocated and `bg-negative` (red) only when over-allocated.

**Decision:** Keep amber for under-allocated. Showing red when the user hasn't filled all shares yet is misleading — it implies an error state before the user has had a chance to enter amounts. Amber correctly communicates "in progress" while red communicates "you've gone too far." The spec's "red for both" was likely a copy simplification.

**Affects:** `frontend/src/components/drawers/CreateSplitDrawer.tsx`

## 2026-06-21 — Splits revamp: SplitDrawer action row uses · separators (spec vs gap-only in original plan)

**Context:** The design spec shows action links as `Record payment · Forgive · Edit · Reset` with `·` separators. The original implementation plan code used only `gap-x-3` spacing. During execution the spec was treated as authoritative for visual design details.

**Decision:** Added literal `·` `<span aria-hidden>` elements between action links to match the spec. The separators are hidden from screen readers via `aria-hidden` so assistive technologies only read the buttons.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-21 — Splits revamp: SplitDrawer fallback title is "Split expense" not "Split detail"

**Context:** The implementation plan code had `title={split?.notes ?? 'Split detail'}` but the design spec explicitly says fallback should be `"Split expense"`.

**Decision:** Applied spec. "Split expense" is clearer to users than "Split detail" as it describes what the drawer is showing.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-21 — TransactionPicker: three-tier escalation instead of single large fetch

**Context:** H4 UX bug: split pickers capped at 50 rows. Options were: (A) raise limit globally, (B) full pagination, (C) tiered escalation (3-month pool + search fallback).

**Decision:** Tier-C. Tier-1 fetches last 90 days (limit 200). If the user types a query with no client matches, tier-2 auto-fires (last year, limit 100, `q` filter). If tier-2 is also empty, a manual "Search all transactions" button triggers tier-3 (all-time, limit 100). This avoids loading thousands of transactions upfront while giving complete coverage at cost of only two extra network requests in the worst case.

**Affects:** `frontend/src/components/TransactionPicker.tsx`, `frontend/src/api/transactions.ts`, `backend/app/routers/transactions.py`

## 2026-06-21 — SplitDrawer txnMap kept at default limit=50 for settlement labels

**Context:** SplitDrawer needs income transaction labels for already-linked settlements (SettlementRow). Replacing the picker removed the need for `incomeTransactions` but `txnMap` (used for label display) still comes from `useTransactions({ type: 'income' })` at the default 50-row limit. The spec explicitly accepted this tradeoff.

**Decision:** Leave the txnMap fetch at limit=50. Settlements outside the top-50 income transactions fall back to a truncated-ID label. Full fix would require fetching the specific settlement transaction IDs only, which is a separate scope.

**Affects:** `frontend/src/components/drawers/SplitDrawer.tsx`

## 2026-06-15 — SpendingClassification: 5-value enum covering intent × necessity + routine

**Context:** User requested tracking "necessary vs unnecessary" expenses. The raw requirement was a 2×2 matrix (wanted/didn't want × necessary/unnecessary) plus a separate "routine" bucket.

**Decision:** Introduced a `SpendingClassification` StrEnum with 5 values: `routine`, `planned_essential`, `planned_discretionary`, `unplanned_essential`, `unplanned_discretionary`. `routine` is its own top-level value (not folded into planned_essential) because recurring predictable spend (rent, EMIs, subscriptions) is a distinct spending pattern from a deliberate one-off essential purchase. Column is nullable — omitting it means "unclassified", which is the correct default for historical/imported transactions.

**Alternatives considered:**
- Boolean `is_necessary` + boolean `is_planned` pair — normalised but harder to display/filter; enum collapses them into a single queryable column
- 4-value (drop `routine`) — loses the recurring-vs-deliberate distinction that users care about for budgeting insight

**Affects:** `backend/app/models/transaction.py`, `backend/app/schemas/transaction.py`, `backend/alembic/versions/0028_spending_classification.py`, `frontend/src/api/transactions.ts`, `frontend/src/components/forms/TransactionForm.tsx`

## 2026-06-15 — Piggy bank linking via existing PiggyBankContribution; no new FK on Transaction

**Context:** Adding piggy bank selection to the transaction form. Two options: add a `piggy_bank_id` FK column to `transactions`, or reuse the existing `piggy_bank_contributions` join table.

**Decision:** Reuse `piggy_bank_contributions`. Adding a direct FK would duplicate the relationship (the join table already models it), and the join table carries richer metadata (`contribution_type`, `amount`, `date`). A helper `_sync_piggy_bank()` in the router deletes any existing contribution for the transaction and inserts a new one atomically. `piggy_bank_id` is exposed as a virtual field on `TransactionResponse` (queried from the join table) and on `TransactionCreate`/`TransactionPatch`.

**Affects:** `backend/app/routers/transactions.py`, `backend/app/schemas/transaction.py`, `frontend/src/api/transactions.ts`, `frontend/src/components/forms/TransactionForm.tsx`

## 2026-06-15 — Categories: single-select in TransactionForm; Tags: multi-select with inline create

**Context:** User clarified that a transaction should belong to one category (mutually exclusive) but can carry multiple tags (dimensions/labels).

**Decision:** Changed the category field in TransactionForm from multi-select chips to a `<select>` dropdown (single-select). `category_ids` array is preserved on the API for backwards compatibility — the form wraps the single id in `[id]` on submit and unwraps `category_ids[0]` on load. Tags remain multi-select chips. Added an inline "Type & press Enter to create" input in the tags section so new tags can be created on the fly without leaving the form (calls `POST /tags` and immediately selects the new tag).

**Alternatives considered:**
- Keep multi-select chips for categories — harder to enforce single-select UX; a dropdown communicates mutual exclusivity more clearly
- Autocomplete for tags — would hide existing tags; chips let users see all options at a glance while still supporting inline creation

**Affects:** `frontend/src/components/forms/TransactionForm.tsx`

## 2026-06-06 — entrypoint.sh execs the passed command; worker waits on api to serialize migrations

**Context:** `backend/entrypoint.sh` ran `alembic upgrade head` then `exec uvicorn app.main:app --host 0.0.0.0 --port 8765` with the uvicorn command **hardcoded** — it ignored `"$@"`. Since the Dockerfile sets `ENTRYPOINT ["/app/entrypoint.sh"]` and no `CMD`, each service's compose `command:` is passed as args to the entrypoint and was being discarded. Two consequences: (1) the API ignored `--workers 3` (prod) / `--reload` (dev), always running a single non-reloading worker; (2) the **worker** service — same image, same entrypoint — ran uvicorn instead of `python -m arq …`, so background jobs never ran.

**Decision:** Change the last line to `exec "$@"` so the per-service compose command is honored. Keep `alembic upgrade head` in the entrypoint. Because both `api` and `worker` now run the entrypoint (and thus alembic) and they start concurrently, add `depends_on: api: condition: service_healthy` to the worker so the API applies migrations first; the worker's subsequent `alembic upgrade head` then runs against an up-to-date schema and is a no-op. This both prevents two concurrent migration runs from racing and guarantees the worker starts against a ready schema.

**Alternatives considered:**
- Guard migrations with a `RUN_MIGRATIONS` env var so only the API runs them — still requires the worker to wait for the schema (so it still needs `depends_on: api`), and adds branching config; the no-op `alembic upgrade head` is simpler and harmless
- A dedicated one-shot migration service — cleaner separation but more moving parts than this single-user deployment needs
- Postgres advisory lock around alembic — solves the race but not the "worker starts before schema ready" problem; serialization via depends_on covers both

**Affects:** `backend/entrypoint.sh`, `infra/docker-compose.yml` (worker `depends_on`). No code/schema change; NFR-1.1 preserved (same compose file, behavior differs only via the existing per-service `command:`).

## 2026-06-06 — Create Split drawer: "already-linked income" derived client-side from existing splits

**Context:** Task B (Create Split drawer frontend). The Link Transaction panel must hide income transactions already used as settlements (the backend rejects them with 409). For expense parents the `Transaction` response exposes `is_split` / `split_id` (computed via the `SplitExpense` join in `transactions.py` `_fetch_split_id`). But settlement **income** transactions carry **no** such flag — `split_id`/`is_split` are only populated for expense parents, so there was no per-transaction signal to exclude already-linked income.

**Decision:** The drawer derives the used-income set on the client from `useListSplits()` — iterate every split's `shares[].settlements[].transaction_id` into a `Set` and exclude those (plus ids already staged on another card in the same form) from the Link panel. The atomic `POST /splits` 409 check remains the server-side safety net.

**Alternatives considered:**
- Add a backend flag (e.g. `is_settlement`/`settlement_split_id`) to `TransactionResponse` — cleaner per-row signal, but requires a join in the hot transactions list path and a schema change; the splits list is already fetched cheaply and is small for a single user
- Filter income server-side via a new query param — more API surface for a single consumer
- Rely solely on the 409 — violates the spec's requirement to exclude them in the picker, and gives a worse UX

**Affects:** `frontend/src/components/drawers/CreateSplitDrawer.tsx`

## 2026-06-06 — Create Split: settlements + forgiveness folded into POST /splits (atomic), not follow-up calls

**Context:** The new Create Split drawer (spec: `docs/specs/create-split-drawer.md`) lets the user pick expenses, set payee shares, link settlement income transactions, and forgive — all before submitting. The existing API would require the client to call `POST /splits` then N× `settle` then M× `forgive`. That sequence is not atomic: if any call after the first fails, the split is already committed and the expense transactions are linked, so a retry hits 409 and the user is stuck with a half-built split.

**Decision:** Extend `POST /splits` to accept per-share `settlement_transaction_ids` and `forgiven_amount`, processed inside the one transaction that already creates the split + shares + `SplitExpense` rows. Each settlement is credited at the income transaction's **full amount** (no manual partial amounts — a share is resolved solely by which transactions are linked plus forgiveness). Validation enforced before commit: settlement must be income, must not already be linked (409), `Σ(settlements) + forgiven ≤ share.amount` (422), and the null-payee own share may carry neither settlements nor forgiveness. Any `HTTPException` raised before `session.commit()` rolls the whole thing back. The standalone `settle`/`forgive`/`unsettle` endpoints stay unchanged for the SplitDrawer's post-hoc editing.

**Alternatives considered:**
- Client-side 3-call sequence (create → settle → forgive) — rejected: not atomic, broken retry path, leaves orphan splits
- A new dedicated endpoint (e.g. `POST /splits/full`) — unnecessary; the existing create path already builds the split in one transaction, so extending its schema is the smaller change and keeps one creation entry point
- Allow manual per-settlement credit amounts (like the `settle` endpoint does) — rejected per product decision: settlement is whole-transaction-only in this flow; partial money handling is done by adjusting the share or forgiveness

**Affects:** `app/schemas/split.py`, `app/routers/splits.py` (`create_split`), `tests/test_splits.py`. No migration — `split_share_settlements` and `split_shares.forgiven_amount` already exist.

## 2026-06-06 — M2: SQL query endpoint user_id enforcement via AST rewrite

**Context:** The previous `_validate_sql` guard checked that the user's SQL *mentioned* a `user_id` column (string walk), then bound `:user_id` as a parameter. This was bypassable: `WHERE user_id = :user_id OR 1=1` passes the check and, depending on AND/OR precedence, could leak all rows.

**Decision:** Replace the string-scan check with `_inject_user_id_filter()`: parse the user's SQL with sqlglot, then use `stmt.transform()` to visit every `Select` node (including CTEs and subqueries), find direct table references in FROM/JOINs, and inject `table.user_id = :user_id` as an AND condition for each table that carries `user_id`. Existing WHERE is wrapped in `Paren` before ANDing, making OR-bypass impossible. Final SQL is generated with `.sql()` (no dialect) so named params stay `:user_id` for SQLAlchemy's `text()`.

**Alternatives considered:**
- PostgreSQL RLS — proper multi-tenant enforcement at the DB level, but requires a migration adding `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + policies for every table; significant complexity for a single-user app
- Keep string-scan, add documentation — doesn't fix the actual bypass

**Affects:** `routers/reports.py`

## 2026-06-04 — `opening_balance` legitimized as a 4th transaction type (TDD v3.1)

**Context:** The original spec and `CLAUDE.md` stated "three types only: expense, income, transfer." The ad-hoc sprint added `opening_balance` to seed an account's starting balance when it is first created. The implementation was already in place (migration, model enum, router guard, frontend display); the spec just hadn't been updated.

**Decision:** Legitimize `opening_balance` as the 4th transaction type in TDD v3.1 and update `CLAUDE.md`. Constraints remain: (1) at most one non-deleted `opening_balance` per account (enforced at application level in the accounts router), (2) excluded from all income/expense/net reports, (3) `split_parent` is still not a type — splits remain a separate entity.

**Affects:** `docs/TDD.md` (v3.1), `docs/CLAUDE.md`

## 2026-06-03 — C2: dashboard net-expense uses SQL view; settlement income excluded at query time

**Context:** FR-7.9 / FR-7.10 require the dashboard to show net split amounts (own share + forgiven) not gross, and to exclude friend repayments from income. Three implementation paths considered.

**Decision:** (1) Fix the `transaction_with_net_amount` SQL view (migration 0027) to also sum `forgiven_amount` for partially-forgiven shares — the Python service already did this correctly, the view was inconsistent. (2) `_monthly_totals` now selects `SUM(net_amount)` from the view for expenses; for income, a `NOT IN (SELECT transaction_id FROM split_share_settlements)` subquery excludes settlement transactions. (3) `_category_breakdown` joins against the view instead of `transactions` directly. (4) New `_pending_splits_from_others_total` is a raw-SQL correlated subquery (amount − forgiven − settled) scoped to the dashboard period, exposed as `pending_splits_from_others` on `DashboardResponse`.

**Alternatives considered:**
- Python-level post-processing (call `net_expense()` per transaction in a loop) — O(N) DB round-trips; rejected
- Define the view as a full SQLAlchemy ORM mapped class — heavier setup for a read-only view used in one place; `sa.table()` lightweight reference is sufficient
- Recalculate pending in `_pending_splits_summary` (already exists) — that helper is global (all time), not period-scoped; a separate helper is cleaner

**Affects:** `alembic/versions/0027_fix_net_amount_view_partial_forgiveness.py`, `routers/dashboard.py`, `schemas/dashboard.py`, `tests/test_dashboard_net_expense.py`

## 2026-06-02 — Split multi-expense: split_expenses join table replaces single FK

**Context:** Original `splits.expense_transaction_id` was a single FK, allowing only one expense transaction per split. User required multiple expense transactions per split (e.g. bundling dinner + drinks into one split). Payee uniqueness rule also needed enforcement: at most one share per payee (including the user's own null-payee share).

**Decision:** (1) New `split_expenses` join table with UNIQUE constraint on `transaction_id` (one expense can belong to at most one split). (2) `splits.expense_transaction_id` column dropped; `SplitExpense` model added. (3) DB trigger `trg_split_invariant` updated to sum via `split_expenses` JOIN. (4) Partial unique index on `split_shares(split_id, payee_id) WHERE payee_id IS NOT NULL` for non-null payee uniqueness; null-payee uniqueness (user's own share) enforced at application level in `create_split` only (bundle is exempt — it creates null-payee shares for anonymous income legs). (5) Bundle flow groups income transactions by `payee_id` → one share per payee with multiple settlements. (6) All API responses changed from `expense_transaction_id: UUID` to `expense_transaction_ids: list[UUID]`.

**Alternatives considered:**
- Keep single FK, limit to one expense per split — too restrictive for real-world use (e.g. dinner + drinks at same outing)
- Allow multiple expenses via array column (PostgreSQL `UUID[]`) — join table is more relational, easier to add indexes/FKs/cascade rules
- Enforce null-payee uniqueness at DB level via expression index on `(split_id) WHERE payee_id IS NULL` — not supported in PostgreSQL (can't have a unique index that allows at most one NULL per group); app-level check is correct

**Affects:** `alembic/versions/0026_split_multi_expense_payee_uniqueness.py`, `models/split.py`, `schemas/split.py`, `routers/splits.py`, `routers/transactions.py`, `services/split_service.py`, `dev_seed.py`, all 4 split test files, `frontend/src/api/splits.ts`, `BundleAsSplitModal.tsx`, `Transactions.tsx`, `SplitDrawer.tsx`, `SplitDetail.tsx`, `TransactionForm.tsx`, `handlers.ts`

## 2026-05-31 — Use shared get_session in imports/gpay routers; register gpay before imports

**Context:** `test_imports.py` and `test_gpay_matcher.py` all failed with FK violations or InterfaceErrors. Root cause: `imports.py` and `gpay.py` each did `from app.db.session import async_session_factory` at module level and defined their own `get_session`. The test fixture patches `_db_session.async_session_factory`, but the module-level binding in these routers was already fixed to the production factory — the patch never took effect.

**Decision:** (1) Both routers now use `from app.db.session import get_session` directly. `get_session` in `app.db.session` accesses `async_session_factory` from the module's globals at call time, so patching the module attribute works. (2) `gpay_router` registered before `imports_router` in `main.py` so static paths (`/gpay-matches`) aren't shadowed by `/{batch_id: uuid.UUID}`.

**Affects:** `app/routers/imports.py`, `app/routers/gpay.py`, `app/main.py`

## 2026-05-27 — Split settlement redesigned to multi-payment join table + partial forgiveness

**Context:** The original settlement model used a single `settlement_transaction_id` FK on `split_shares`, meaning only one income transaction could settle a payee's share. The user wanted: (1) multiple income transactions adding up to settle one share, (2) partial forgiveness (absorb only part of the unpaid remainder), (3) payee tracking kept on shares for traceability.

**Decision:** Replaced the single FK with a `split_share_settlements` join table (`share_id`, `transaction_id`, `amount`, `created_at`) — UNIQUE on `(share_id, transaction_id)`. Each income transaction remains 1:1 with one share (no cross-share splitting), but the same share can accumulate many payment rows. Added `forgiven_amount NUMERIC(15,2) DEFAULT 0` to `split_shares`; removed `settlement_transaction_id`, `settled_at`, `forgiven_at`. Status is derived at write time: `paid + forgiven >= amount` → settled (if `paid > 0`) or forgiven (if `paid == 0`); otherwise pending. `POST /forgive { amount }` is a SET operation (replaces prior value, not incremental). `POST /unsettle` is a nuclear reset: deletes all settlements + zeros forgiven_amount.

**Alternatives considered:**
- Keep single FK, require exact match — doesn't allow partial payments or multi-payment flows
- Make `forgiven_amount` incremental (add on each call) — SET is simpler and avoids drift; caller can always calculate the new total
- Allow one income transaction to settle parts of multiple shares — useful edge case but adds complexity; deferred

**Affects:** `0024_split_settlements.py`, `models/split.py`, `schemas/split.py`, `routers/splits.py`, `dev_seed.py`, `test_splits_settle.py`, `test_splits_bundle.py`, `test_splits.py`

## 2026-05-26 — Budget transaction linking: period bucket derived from transaction date, not stored

**Context:** When a user links a transaction to a budget, the system needs to show only the spending for the selected global period (e.g. May 2026), not the entire budget lifetime (Jan–May). The question was whether to store a "period key" in the `transaction_budgets` join table or derive it at query time.

**Decision:** No new column needed in `transaction_budgets`. The period bucket is derived at query time by filtering `transacted_at` against the period window (`from`/`to` params passed from the global period context). Three coordinated fixes: (1) `list_budget_transactions` now defaults to `_current_period_window(b)` instead of `b.start_date/b.end_date`; (2) `BudgetDrawer` and `BudgetDetail` both pass global period dates to the transactions query; (3) `TransactionForm` now has a budget picker (expense-only chip toggle) that sends `budget_ids` in the create/patch payload. `TransactionResponse` extended with `budget_ids` so pre-population works on edit.

**Alternatives considered:**
- Store a `period_key` (e.g. "2026-05") in `transaction_budgets` — adds complexity and would need migration; date filtering achieves the same result without new schema
- Period filtering only on the backend default — risk of stale frontend; better to have both the frontend pass explicit params AND the backend default to current period

**Affects:** `backend/app/routers/budgets.py` (`list_budget_transactions`), `backend/app/schemas/transaction.py` (`TransactionResponse.budget_ids`), `backend/app/routers/transactions.py` (`_fetch_budget_ids`, `_to_response`), `frontend/src/components/drawers/BudgetDrawer.tsx`, `frontend/src/pages/BudgetDetail.tsx`, `frontend/src/components/forms/TransactionForm.tsx`, `frontend/src/api/transactions.ts`, `frontend/src/test/handlers.ts`

## 2026-05-26 — Budget period filter uses activated_at + rrule.before/after for current-period detection

**Context:** Budgets need a time-period filter (e.g. "last month") to show which budgets were active then and what was spent during that period. Needed both a field to record activation time and robust current-period detection for recurring budgets.

**Decision:** Added `activated_at TIMESTAMPTZ` column (migration 0022). `list_budgets` now accepts `from_date`/`to_date` and filters by `activated_at <= to_date AND end_date >= from_date`. `_current_period_window` was rewritten from `expand_budget(b, today, today)` to `rrulestr.before(today)` + `rrulestr.after(today)` — the expand approach returned empty if today was not an exact occurrence date (e.g. mid-month). `_compute_current_spent` accepts explicit period params; period-filtered views pass them directly, bypassing the recurrence-window logic.

**Custom interval:** Stored as `FREQ=DAILY;INTERVAL=X` in the existing `recurrence_rule` column — no new field needed; dateutil already handles it.

**Affects:** `backend/alembic/versions/0022_budget_activated_at.py`, `models/budget.py`, `schemas/budget.py`, `routers/budgets.py`, `dev_seed.py`, `frontend/src/api/budgets.ts`, `frontend/src/pages/Budgets.tsx`, `frontend/src/test/handlers.ts`

## 2026-05-26 — Budget current_spent uses per-budget current-period window via expand_budget

**Context:** `_batch_spent` was using the budget's overall `start_date`/`end_date` to filter transactions, so a recurring monthly budget accumulated all spending since its creation instead of just the current month.

**Decision:** Replaced `_batch_spent` with `_compute_current_spent` (per-budget) + `_current_period_window`. For recurring budgets, `expand_budget(b, today, today)` finds today's occurrence and returns its `start_date`/`end_date` as the window. For ad-hoc budgets, `start_date`/`end_date` are used unchanged. `_batch_spent` now just iterates and calls `_compute_current_spent` per budget.

**Alternatives considered:**
- Add `activated_at` column to track when a budget period starts (user's suggestion) — expand_budget already has the recurrence logic, no new DB column needed
- Keep the batched JOIN query but pass per-budget windows via CASE/VALUES — overly complex for a list that's typically <50 rows

**Affects:** `backend/app/routers/budgets.py`

## 2026-05-25 — Progress ring mount animation uses requestAnimationFrame + CSS transition

**Context:** Four separate `ProgressRing` components needed to animate from 0% to the real value on initial render. Pure CSS transitions don't fire on mount because the element is painted with the final value immediately.

**Decision:** `useState(circumference)` (fully offset = 0%) as initial state, then a `useEffect` with a single `requestAnimationFrame` to set the real offset. The browser paints the 0% frame, rAF fires after the paint, React state update triggers the CSS `stroke-dashoffset` transition. One `transition` style on the arc circle handles both mount animation and subsequent value changes.

**Alternatives considered:**
- CSS `@keyframes` animation — can't be driven by a runtime value; would need `animation-delay` hack
- Framer Motion / react-spring — brings a dependency for one simple effect
- Double-rAF pattern — sometimes needed for DOM mutations but single rAF is sufficient for React state updates after mount

**Affects:** `PiggyBankProgressRing.tsx`, `PiggyBankDrawer.tsx` (local `ProgressRing`), `PiggyBankDetail.tsx`, `PiggyBanks.tsx`.

## 2026-05-25 — Cash flow buckets embedded in /dashboard/home response, not a separate endpoint

**Context:** Dashboard needs time-series income vs expense data to render the cash flow chart. Two approaches: add it to the existing dashboard payload, or create a separate `/dashboard/cashflow` endpoint.

**Decision:** Added `cashflow_buckets: list[CashFlowBucket]` directly to `DashboardResponse`. Avoids a second network round-trip; the dashboard already fetches everything the page needs in one call. The bucket query is a single `GROUP BY (type, date_trunc(...))` on the same transaction table already being queried.

**Alternatives considered:**
- Separate endpoint — cleaner API surface, independently cacheable, but costs an extra fetch and complicates the frontend data flow
- Client-side aggregation from transaction list — unbounded result set, not paginated, would require fetching all transactions for the period

**Affects:** `backend/app/schemas/dashboard.py` (`CashFlowBucket`, `DashboardResponse`), `backend/app/routers/dashboard.py` (`_cashflow_buckets`), `frontend/src/api/dashboard.ts`, `frontend/src/components/dashboard/CashFlowChart.tsx`.

## 2026-05-25 — Budget detail transaction drawer uses a local adapter instead of re-fetching

**Context:** `BudgetDetail` shows `BudgetTransactionItem` rows. Clicking a row should open `TransactionDrawer`, which expects a full `Transaction` object. `BudgetTransactionItem` is a subset — it's missing `tag_ids`, `notes`, `to_account_id`, `subscription_id`, etc.

**Decision:** `toTransaction()` adapter fills in missing fields with safe defaults (`tag_ids: []`, `notes: null`, etc.) and casts to `Transaction`. The drawer gracefully skips sections with empty/null values, so the user sees all available data (account, payee, categories, amount, date) without an extra API call per click.

**Alternatives considered:**
- Fetch `GET /transactions/{id}` on click — shows complete data (tags, notes) but adds latency and a loading state inside the drawer; tags/notes are rarely present on budget-linked transactions anyway
- Extend the budget transactions endpoint to return full `Transaction` objects — over-fetches data the list view doesn't need

**Affects:** `frontend/src/pages/BudgetDetail.tsx`.

## 2026-05-25 — Cash flow bucket granularity auto-selected by period duration

**Context:** The cash flow chart needs to choose between daily, weekly, and monthly bars. Fixed granularity per period type (e.g. "month always → daily") doesn't work for custom periods of arbitrary length.

**Decision:** Duration-based threshold: ≤31 days → `date_trunc('day')`, ≤91 days → `date_trunc('week')`, >91 days → `date_trunc('month')`. This keeps the chart readable (≤31 bars) regardless of which period is selected.

**Affects:** `backend/app/routers/dashboard.py` (`_cashflow_buckets`).

## 2026-05-25 — Dev mode auth bypass uses HTTPBearer(auto_error=False) with fallback user

**Context:** User runs DEV_MODE=true on the production server to test features without a local Docker setup. The `get_current_user` dependency previously required a valid Bearer token unconditionally.

**Decision:** Changed `_bearer = HTTPBearer(auto_error=False)` and made `credentials` optional. When `dev_mode=True` and no token is present, the dependency looks up the dev seed user by its fixed UUID and returns it directly. If the dev user doesn't exist in the DB, it falls through to the standard 401 path.

**Alternatives considered:**
- A separate `DevAuthMiddleware` that injects a fake token — more complex, touches the request pipeline
- A distinct `get_current_user_dev` dependency that routes would use in dev mode — requires changing every router, error-prone



## 2026-05-25 — Generic table parser replaces HDFC-specific parser

**Context:** The original `HDFCParser` was hardcoded to HDFC's column layout. Real bank PDFs vary: some have separate withdrawal/deposit columns, others use Dr/Cr suffixes, others have no column headers at all.

**Decision:** Dropped `HDFCParser` entirely and replaced it with `GenericTableParser` in `backend/app/parsers/banks/generic.py`. It detects layout from column headers using flexible substring matching, then handles three layouts: dual-column (separate debit/credit), single-column with Dr/Cr suffix, and headerless (structure inferred from row data). The parser registry now points to `GenericTableParser` for all inputs.

**Alternatives considered:**
- Keep HDFC parser + add per-bank subclasses — grows linearly with bank count; most banks are minor variants of the same three layouts
- Config-driven column mappings — overfits to known banks, still fails on unknown ones

**Affects:** `backend/app/parsers/banks/generic.py` (new), `backend/app/parsers/banks/hdfc.py` (deleted), `backend/app/parsers/registry.py`, `backend/tests/test_parser.py` (replaced `test_hdfc_parser.py`).

## 2026-05-25 — budget `_batch_spent` uses two date-windowed batched queries instead of one GROUP BY

**Context:** The original `_batch_spent` helper only counted explicit `transaction_budgets` links with no date filter. The drawer's `list_budget_transactions` also counts category-matched transactions and respects `budget.start_date / end_date`. This caused the list page to show a different (lower) spend figure than the drawer.

**Decision:** Rewrote `_batch_spent` to run two batched queries — (1) explicit links via `transaction_budgets`, (2) category matches via `transaction_categories` — both date-windowed by joining `Budget` and filtering on `start_date / end_date`. Results are summed per budget_id. This matches the drawer logic exactly.

**Alternatives considered:**
- Single query with UNION — harder to read, mixing join paths in one query is fragile
- Reuse `list_budget_transactions` endpoint logic — that runs per-budget; batching requires a different approach

**Affects:** `backend/app/routers/budgets.py` (`_batch_spent`).

## 2026-05-23 — Dev seed lives in app/dev_seed.py, called from lifespan

**Context:** Dev mode needed realistic fixture data spanning all domain entities
(accounts, transactions, budgets, subscriptions, piggy banks) to support UI
development without manually creating data each time.

**Decision:** Created `backend/app/dev_seed.py` as a standalone idempotent seed
module. It uses fixed UUIDs and a check-before-insert pattern so it's safe to
call on every startup. Called from the existing `_seed_dev_user()` lifespan hook
in `main.py`, lazy-imported to avoid import cost in production.

**Alternatives considered:**
- Alembic data migration — couples dev fixtures to the migration chain; hard to
  evolve as features are added
- CLI script (e.g. `uv run python seed.py`) — requires manual step; easy to forget
- pytest fixtures only — test fixtures use in-memory SQLite; dev seed needs
  real Postgres with the full schema, different use case

**Affects:** `backend/app/dev_seed.py` (new), `backend/app/main.py` (call site),
`docs/CLAUDE.md` (update-when rules for future Claude sessions).

## 2026-05-23 — Split invariant DB trigger uses DEFERRABLE INITIALLY DEFERRED

**Context:** The invariant trigger on split_shares (SUM(shares) == parent transaction amount) fires AFTER INSERT/UPDATE/DELETE on each row. If it fires immediately after each row, inserting multiple shares within a single transaction would fail after the first insert (partial sum < total).

**Decision:** Used a PostgreSQL CONSTRAINT TRIGGER with DEFERRABLE INITIALLY DEFERRED. This defers the invariant check to commit time, so all shares can be inserted within one transaction before the constraint is evaluated.

**Alternatives considered:**
- AFTER STATEMENT trigger — PostgreSQL constraint triggers can only be FOR EACH ROW, not FOR EACH STATEMENT, so this isn't available
- Immediate trigger with "allow partial" logic (e.g. only fire when sum > expected) — fragile and makes delete-to-break harder to enforce
- Application-only enforcement (no DB trigger) — violates the TDD requirement for dual-layer enforcement

**Affects:** `0009_splits.py` (trigger SQL), `test_splits_schema.py` (custom fixture creates the trigger for schema tests, since db_tables uses Base.metadata.create_all which doesn't install triggers).
The format: date, title, context, decision, alternatives, what it affects.

## 2026-05-23 — Setup prerequisites live in docs/SETUP.md, not docs/running.md

**Context:** `docs/running.md` already covers how to run the stack (options 1–3), but had no coherent "what do I install on this machine first" section per deployment target. The README linked nowhere useful.

**Decision:** Created `docs/SETUP.md` as the dedicated "start here" file covering OS-level prerequisites (Git, Docker, Python, Bun) for three scenarios: Local PC, Pi 5, Cloud VPS. `docs/running.md` retains the run instructions and gets a one-line cross-reference. README updated to link SETUP.md prominently.

**Alternatives considered:**
- Extend the existing Prerequisites table in `running.md` — that file is already long; mixing "install Docker" with "run migrations" in one document was the root of the confusion
- One file per scenario — unnecessary fragmentation; a single SETUP.md with H2 sections per scenario is scannable

**Affects:** `docs/SETUP.md` (new), `README.md`, `docs/running.md` (cross-ref only), `docs/todo.md` (backlog items added).

## 2026-05-23 — transaction_budgets join table created without budget_id FK

**Context:** Task 3.1 requires a transaction_budgets join table, but the budgets table doesn't exist until M5.

**Decision:** Created transaction_budgets now with transaction_id FK → transactions, and budget_id as a plain UUID column (no FK). The FK to budgets will be added in the M5 migration when the budgets table exists.

**Alternatives considered:**
- Skip transaction_budgets until M5 — would mean PATCH /transactions accepting budget_ids couldn't be added in M3
- Use a deferred FK — not supported cleanly in SQLAlchemy / Postgres without separate ALTER TABLE

**Affects:** `0008_transactions.py`, `transaction.py`, `transactions.py` router (budget_ids accepted in create/patch).

## 2026-05-23 — Payee response extended with default_category_ids

**Context:** TransactionForm (Task 3.3) needs to auto-populate categories when a payee is selected. The payee_default_categories join table exists (from M2.5) but wasn't exposed in the API.

**Decision:** Added `default_category_ids: list[uuid.UUID]` to PayeeResponse. All payee router endpoints now query the join table and include the field. The Table reference (payee_default_categories) was added to category.py to enable this query.

**Alternatives considered:**
- Separate GET /payees/{id}/categories endpoint — extra round trip, more complex frontend
- Skip auto-populate in M3 — doesn't meet prompt_plan spec

**Affects:** `app/models/category.py`, `app/schemas/payee.py`, `app/routers/payees.py`, `frontend/src/api/payees.ts`.

## 2026-05-23 — Dev mode toggled via DEV_MODE env var (plain env, not YAML config)

**Context:** An earlier plan called for a `.dev-config.yml` file + `infra/load-dev-config.py` loader to toggle dev mode. The `.dev-config.yml` file was never shipped; only `load-dev-config.py` exists. In practice dev mode is controlled directly by the `DEV_MODE=true` env var (read via pydantic-settings in `app/config.py`).

**Decision:** Keep plain env var (`DEV_MODE`) as the sole toggle. The `load-dev-config.py` script remains as a convenience helper but is not required. No `.dev-config.yml` file exists or is needed.

**Affects:** `backend/app/config.py` (`dev_mode: bool = False`), `infra/load-dev-config.py` (optional helper), `infra/env.example`. The `DEV_MODE_BACKEND / DEV_MODE_FRONTEND / DEV_MODE_INFRA` split was planned but never implemented.
## 2026-05-24 — Production docker-compose split into base + dev override

**Context:** The development compose needed code volume mounts and `--reload` for hot iteration, while production needs multi-worker uvicorn and no mounts. Both use the same `docker-compose.yml` filename (per NFR-1.1 "same file for home server + VPS").

**Decision:** Made `docker-compose.yml` the production baseline (no mounts, `--workers 3`, resource limits). Created `docker-compose.override.yml` for dev which Docker Compose applies automatically when present. Production servers don't have the override file. Added `make prod-up` for running production mode locally.

**Alternatives considered:**
- Build-arg or `COMPOSE_FILE` env var to switch profiles — less discoverable
- Separate `docker-compose.dev.yml` requiring explicit `-f` flag — would break existing `make up`

**Affects:** `infra/docker-compose.yml`, `infra/docker-compose.override.yml` (new), `infra/Makefile`, `docs/running.md`.

## 2026-05-23 — Export and import-archive share one router file; ExportJob stored in DB (not Redis)

**Context:** Tasks 12.1 (export) and 12.2 (import-archive) both need /export and /import-archive endpoints. Job status needs persistence across the ARQ worker and the API process.

**Decision:** Put both endpoints in `app/routers/export.py`. Used a DB-backed `ExportJob` model for status (pending/running/done/failed) rather than Redis keys, so job history is durable and queryable. Import-archive runs synchronously inside the API handler (no separate ARQ job) since the operation is bounded by archive size and a single-user transaction.

**Alternatives considered:**
- Redis-only status store — lost on restart; requires Redis to be running in tests
- Separate router files — needless fragmentation for two small endpoint groups
- ARQ job for import — adds queue latency with no benefit; the atomic DB transaction blocks anyway

**Affects:** `app/models/export_job.py`, `app/routers/export.py`, `0019_export_jobs.py`.

## 2026-07-11 — Split form resolves transactions per-id; TransactionPicker primes the query cache

**Context:** The Create/Edit Split drawer computed totals and labels from its own 90-day / 200-item transaction pools. The TransactionPicker searches up to a year (tier 2) or all time (tier 3), so a transaction picked from search results outside the pool window resolved to nothing: total showed ₹0, "Use remainder" filled 0, and linked settlements rendered as a raw UUID slice with +₹0.

**Decision:** SplitForm now resolves every referenced transaction (selected expenses + all linked settlements) individually via `useQueries` on `['transaction', id]` — no date-window pool at all. TransactionPicker calls `queryClient.setQueryData(['transaction', id], txn)` on select, so the just-picked row is served from cache instantly (no extra fetch, works for every picker consumer). Edit-mode pre-selected ids are covered by the same queries.

**Alternatives considered:**
- Passing the full Transaction object up through onChange — changes the picker's public API and still leaves edit-mode initial ids unresolved.
- Widening the pool window to all-time — unbounded fetch, still capped by page size.

**Affects:** `frontend/src/components/SplitForm.tsx`, `frontend/src/components/TransactionPicker.tsx`.

## 2026-07-11 (2) — Amount-owed auto-fill reads settlement amounts from the query cache, not the local txnMap

**Context:** Follow-up to the same-day split-drawer fix. Linking a payment via "+ Link payments" should auto-fill the payee's "Amount owed" field (previously it stayed at whatever was typed/blank, forcing users to manually copy the linked payment's amount). The naive fix — sum `txnMap[id]?.amount` for the newly linked ids inside the `settlementIds` state update — read stale data: `txnMap` is built from `useQueries` keyed off `shares` from the *previous* render, so the just-picked transaction's amount isn't in it yet on the render where `onChange` fires.

**Decision:** `updateSettlements` reads each newly-linked id via `queryClient.getQueryData(['transaction', id])` (falling back to `txnMap` for ids already resolved) instead of `txnMap` alone. TransactionPicker's `handleSelect` already primes that cache entry synchronously before calling `onChange`, so the freshly-picked amount is available immediately. Auto-fill only applies while the amount field is untouched (`PayeeShare.touched`); a manual edit turns off the sync so linking further payments won't clobber a user-entered value.

**Alternatives considered:**
- Passing the full `Transaction` object through `TransactionPicker`'s `onChange` — bigger API change across all picker consumers for one caller's need.
- `useEffect` reacting to `settlementIds` changes and recomputing from `txnMap` — same staleness problem, just deferred one render; still lags behind the synchronous cache write.

**Affects:** `frontend/src/components/SplitForm.tsx`.

## 2026-07-11 (3) — Split form UI: standalone Done button, and "I'm not part of this split" checkbox

**Context:** User feedback on the same-day revamp: (1) the expense picker's toggle button relabeled itself between "Add expense" and "Done adding" in the same slot, which read as one ambiguous control; (2) no way to exclude yourself entirely from a split (e.g. you're just facilitating a payment between two other people) without leaving "Your share" at a confusing 0.

**Decision:** Split the toggle into two controls — "+ Add expense" only shows when the picker is closed; once open, a "Select expenses" header row with a right-aligned "Done" button (same pattern as the existing "Link settlement" panel) closes it. Added an `excludeMe` checkbox next to the "Your share" label; when checked, the amount input is hidden entirely and `myShareNum` is forced to 0 regardless of any previously typed value (which is preserved in state and restored if unchecked). Edit mode defaults the checkbox to checked when the loaded split has no `payee_id: null` share.

**Affects:** `frontend/src/components/SplitForm.tsx`.

## 2026-07-11 (4) — Transaction edit: local-time datetime-local handling + per-id cache invalidation

**Context:** Investigating a report of "opening_balance duplicate" error led to discovering the account/transaction referenced didn't exist in the DB at all (stale frontend reference, not a backend bug — no code change needed there). The user's real complaint was that editing a transaction's date "doesn't cascade" — most noticeable on opening_balance transactions since those get corrected after the fact.

**Decision:** Two independent bugs, both in the transaction edit path:
1. `TransactionForm.tsx` built the `<input type="datetime-local">` value via `initial.transacted_at.slice(0, 16)` on the raw UTC ISO string, and formatted new transactions via `new Date().toISOString().slice(0, 16)`. `datetime-local` has no timezone — it displays the string as literal wall-clock. For any user not in UTC, this both displayed the wrong time and, on submit (even with the field untouched), silently shifted the stored instant by the browser's UTC offset. Fixed with a `toDatetimeLocalValue(date: Date)` helper that reads local Date components (`getFullYear`/`getHours`/etc.) instead of slicing an ISO string.
2. `usePatchTransaction`/`useDeleteTransaction` in `api/transactions.ts` invalidated `['transactions']` (plural list) but never `['transaction', id]` (singular detail key) — a *different* noun, so React Query's prefix-based invalidation never touched it. `SplitForm.tsx`, `SplitDrawer.tsx`, `SplitDetail.tsx`, and the transaction edit page (`useTransaction`) all read that singular key directly, so they kept serving the pre-edit snapshot for up to the 5-minute `staleTime`. Fixed by also invalidating `['transaction', id]` in both mutations' `onSuccess`.

An Explore-agent audit of the rest of `frontend/src/api/` confirmed this mismatched-noun pattern is unique to transactions — every other file's singular detail key shares the plural key's prefix (e.g. `['budgets', id]` vs `['budgets']`), so cascading invalidation already worked there.

**Affects:** `frontend/src/components/forms/TransactionForm.tsx`, `frontend/src/api/transactions.ts`.

## 2026-07-11 (5) — Dashboard account balances scoped to period end; fixed a pervasive transfer-in bug found along the way

**Context:** User wanted the "Account Balances" dashboard section to show each account's balance as of the end of the selected period (or "now" for the current, still-open period), not the account's live current_balance — so picking "January" shows Jan 31 balances even if the account has since moved.

**Decision:** Added `_balance_delta_since(session, user_id, acc_ids, since)` in `routers/dashboard.py`: sums the net income/expense/transfer effect of every transaction dated on/after `since`, excluding `opening_balance` (it's a permanent one-time seed baked into `current_balance`, never period-scoped — matches FR-9). `_account_balances` now computes `current_balance - delta_since(period_end)` per account, giving exactly the balance as of the period boundary; a period_end in the future (current month) naturally reduces to the live balance since nothing is dated beyond it. Refactored `_cashflow_by_account`'s existing (near-identical, duplicated) "opening balance at period_start" calculation to reuse this same helper instead of re-deriving it inline.

Renamed `AccountBalanceItem.current_balance` → `.balance` (schema + frontend type + `Dashboard.tsx` + MSW fixture) since the field no longer means "live balance" — keeping the old name would have been actively misleading. `total_balance` in the dashboard summary now sums the same period-scoped `.balance`, so the hero "Balance" stat card is consistent with the Account Balances section below it (previously it summed the live balance while everything else on the page was period-scoped). Dashboard.tsx also gained an "Account Balances — as of {date}" label (min(period_end, today), showing "today" when the period is still open) so the scoping isn't silently invisible to the user.

**Bug found while writing this:** Auditing the existing "opening balance" query (which I was refactoring into the shared helper) turned up that `SUM(Transaction.to_amount)` for transfer-in credit silently drops every same-currency transfer, because `to_amount` is only populated for cross-currency transfers — the frontend `TransactionForm` never sends it otherwise, so it's `NULL` for essentially all real-world transfers. The live-balance code path (`_apply_transfer_balances`) already handles this correctly via `(txn.to_amount or txn.amount)`, but the dashboard's aggregate SQL queries didn't. Since this feeds the cashflow chart's *running* balance, one dropped transfer-in permanently offsets every subsequent bucket for that account — this is very likely what the user meant by "the cash flow chart looks completely wrong." Fixed both occurrences (the new shared helper, and `_cashflow_by_account`'s per-bucket transfer-in query) with `sa.func.coalesce(Transaction.to_amount, Transaction.amount)`.

**Affects:** `backend/app/routers/dashboard.py`, `backend/app/schemas/dashboard.py`, `frontend/src/api/dashboard.ts`, `frontend/src/pages/Dashboard.tsx`, `frontend/src/test/handlers.ts`. 3 new/updated backend tests (period-end scoping, transfer credit regression); no DB available locally to execute them — syntax-checked only, flagged to user.

## 2026-07-11 (6) — Moved the transactions page-size selector into the header, next to Filters

**Context:** User asked for the "Show X per page" control to move from the pagination footer up into the header row, positioned to the left of the Filters button.

**Decision:** Moved the `<select aria-label="Rows per page">` from the bottom pagination bar into the header's control row, placed between the sort controls and the Filters button. Kept it gated by the same `showPagination` condition it always had (only shown when there's more than one page) rather than making it unconditionally visible, since the ask was about position, not visibility rules.

**Discovered while validating:** `Transactions.test.tsx` (12 tests) and a wide swath of unrelated page tests (Categories, Tags, ImportReview, PiggyBankDrawer, BudgetForm — 64 failures total in the full suite) fail with `useToast must be used within ToastProvider` / `usePeriod must be used inside PeriodProvider`. Traced to an older commit (`734cb94`, predates this session) that added toast notifications and period-context usage to several pages without updating the shared `renderWithQuery` test helper to wrap `ToastProvider`/`PeriodProvider`. Confirmed via `git stash` that every file touched today is unaffected — reverting each in isolation reproduces the identical failure count. Not fixed (out of scope for today's asks); flagged to the user as a pre-existing test-infra gap worth a dedicated follow-up.

**Affects:** `frontend/src/pages/Transactions.tsx`.

## 2026-07-11 (7) — Cash flow chart: truncate instead of round when abbreviating amounts

**Context:** User noticed the chart's ₹K/₹L abbreviations rounded off the underlying amount (e.g. ₹81,483 displayed as ₹81K, losing precision the axis/tooltip should convey) and asked that it not round — e.g. 81,483 should read at least 81.4K.

**Decision:** `formatINR` in `CashFlowChart.tsx` now truncates toward zero to 1 decimal place instead of `.toFixed(0)`/`.toFixed(1)` (which round to nearest). A displayed abbreviated value now never overstates the real amount.

**Affects:** `frontend/src/components/dashboard/CashFlowChart.tsx`. Updated existing test expectations to match (5 assertions changed for values that rounded up under the old logic); added a dedicated truncation regression test using the user's own example (81,483 → "81.4K").

## 2026-07-11 (8) — Account balance: computed from the ledger, not an imperatively-maintained cached column (Phase 1)

**Context:** User reported a real production discrepancy between kanakku's displayed balance and their actual bank statement. Investigation via read-only queries against the production DB (run by the user, results shared back) showed all 5 real accounts had drift between the stored `current_balance` column and a from-scratch recomputation of the same account's transaction history. Root cause: `routers/imports.py`'s `confirm_records` inserted `Transaction` rows via `session.add()` directly, bypassing the `apply_balance()` logic that every other create/edit/delete/restore path in `transactions.py` correctly calls — imported transactions never touched account balance at all. `replace_existing` was worse: it soft-deleted the old transaction and added the replacement without touching balance on either side, only staying correct by coincidence when the replacement amount matched exactly.

**Decision:** Rather than just patch the two missing call sites (which would leave the underlying design flaw — any future code path inserting a Transaction row can make the identical mistake, with nothing to catch it), redesign so there is no separate maintained value to desync in the first place. `Account.current_balance` becomes computed on read: `SUM()` over the ledger, in a new `app/services/account_balance.py` (`compute_balance`/`compute_balances`, batched, `as_of`-bounded for historical/period queries). At this app's real transaction volume (~200-300/month per user, so even a decade of heavy use is a few tens of thousands of rows per account), the query costs low single-digit milliseconds — the cached-column design was never buying real performance, only the *risk* of exactly this bug.

**Staged rollout (Phase 1, this entry; Phase 2 later):** kept the `accounts.current_balance` DB column in place — stopped writing to it from every mutation path, but didn't drop it yet, so its last-written value serves as a frozen snapshot the user can manually compare against the newly computed value (and their real bank statements) before a follow-up migration removes the column for good. This was explicitly chosen over a single big migration given no local test DB is available to verify the new logic before it touches the user's real production data.

**Necessary correctness fix bundled into Phase 1 (not optional scope creep):** `create_account` previously set `current_balance = opening_balance` directly with zero corresponding ledger transaction. Once balance reads switch to computed-from-ledger, that would make every newly created account show ₹0 despite a nonzero entered opening balance — a regression Phase 1 would introduce on day one if left alone. Fixed by having `create_account` insert a real `opening_balance`-type Transaction whenever `opening_balance != 0`. This also happens to close the "two sources of truth for a starting balance" gap that caused the original investigation's first false alarm this session (an account's `opening_balance` field being set independently of, and sometimes duplicated by, a separately-created `opening_balance` transaction).

**Also refactored:** `dashboard.py`'s `_account_balances` and `_cashflow_by_account`'s "opening balance at period_start" step both used to compute a historical balance as `live_current_balance − delta_since(as_of)`. With balance itself now computed, that indirection collapses to a direct `compute_balances(as_of=...)` call — deleted the old `_balance_delta_since` helper (functionality subsumed by `compute_balances`).

**Alternatives considered:**
- Just fix the two missing `apply_balance` calls in `imports.py` — the minimal fix, but leaves the design flaw (nothing stops the next new code path from making the same mistake) that directly caused this bug.
- A DB trigger to enforce the invariant at the database layer instead of removing the cache — stronger safety net than application code remembering, but still an imperative mechanism (just relocated), and more complex to test/reason about than deleting the code entirely.
- One combined migration (compute-balance switch + drop column) instead of a staged rollout — rejected given the inability to test against a real database before deploying to the user's actual financial data; the staged approach gives a built-in verification step for free.

## 2026-07-11 (9) — Transactions list: transfers count as real credit/debit once account-filtered; added opening/closing balance to the response

**Context:** User compared their real June Union Bank statement (Total Debits ₹1,28,119.70 / Total Credits ₹1,26,037.67) against the app's Transactions page for the same account+month (−₹82,082.03 / +₹46,037.67) — individual transactions matched, but the summary totals didn't. Root cause: `list_transactions`'s `total_inflow`/`total_outflow` aggregates only summed `income`/`expense`-type transactions, excluding transfers entirely, with the reasoning "transfers net to zero between own accounts" (comment in the code). That's true only when viewing the whole portfolio at once — once the view is filtered to one account, a transfer into or out of *that* account is a real credit/debit on its ledger, exactly what a bank statement shows. The missing legs (a transfer-in and a transfer-out) accounted for the entire gap.

**Decision:** When `account_id` filters the list to specific accounts, `total_inflow`/`total_outflow` now also include transfer legs in the correct direction relative to the filtered account(s) — `to_account_id` in the filtered set counts as inflow (crediting `coalesce(to_amount, amount)`, matching the same-currency-transfer convention used elsewhere), `account_id` in the filtered set counts as outflow. With no account filter, transfers are still excluded (portfolio-wide net-zero holds). Gated on `type is None or type == transfer` so an explicit `type=income`/`type=expense` filter isn't silently widened.

**Also added (explicit ask):** `opening_balance`/`closing_balance` fields on `TransactionListResponse`, summed across whichever accounts the view is scoped to (the account filter, or every account the user owns if unfiltered). `opening_balance` = `compute_balances(as_of=from_date)` (0 if no `from_date`, since there's no bounded start to measure "before" against); `closing_balance` = `opening_balance + total_inflow − total_outflow`, mirroring the bank statement's own "Opening + Credits − Debits = Closing" identity — which is also how the user validated the discrepancy in the first place, so the same identity now holds inside the app.

**Test-DB access, first time this session:** found a running local Docker Postgres (`infra-db-1`, already up) with a pre-existing `kanakku_test` database, letting the whole backend suite actually run for the first time since the Phase 1 account-balance refactor (commit `d780d07`) — that refactor had only ever been `py_compile`-checked. Running for real surfaced 4 pre-existing regressions: tests asserting bare transaction-list counts (`test_list_returns_own_transactions`, `test_list_excludes_deleted_by_default`, `test_filter_by_account`, `test_cursor_pagination`) broke because `create_account`'s new `opening_balance` Transaction row (added in Phase 1) now legitimately appears in listings. Fixed by scoping those assertions with `type=expense` where that was already the test's intent. Also fixed `test_replace_existing_updates_account_balance` (added last session, never executed), which asserted a soft-deleted transaction's `deleted_at` via a GET that 404s by design (soft-deleted rows are excluded from `GET /transactions/{id}` unless `include_deleted`) — changed the assertion to expect the 404 directly.

**Found but explicitly out of scope:** `tests/conftest.py`'s `db_tables` fixture builds the schema via `Base.metadata.create_all`, which only creates ORM-mapped tables — it never runs Alembic migrations, so raw-SQL objects like the `transaction_with_net_amount` view (migration `0010_net_expense_view.py`) don't exist in the test DB. This fails all of `test_dashboard.py` and `test_dashboard_net_expense.py` (`UndefinedTableError`) regardless of any code change; confirmed pre-existing and unrelated by scope (no file in either failing suite was touched this session). `test_export.py`, `test_cli.py`, `test_import_archive.py`, `test_payment_methods.py`, `test_reports_query.py` also have pre-existing unrelated failures (multi-user `/auth/setup` returning 404 on a second call, ARQ export jobs staying "pending" with no worker running, a missing UPI-app validation, a missing SQL-injection guard on `/reports/query`) — none touch code from this session; flagged for a separate follow-up, not fixed here.

**Affects:** `backend/app/routers/transactions.py`, `backend/app/schemas/transaction.py`, `frontend/src/api/transactions.ts`, `frontend/src/pages/Transactions.tsx`, `backend/tests/test_transactions.py` (2 new tests), `backend/tests/test_imports.py` (1 test fixed). Full `test_transactions.py`/`test_imports.py`/`test_accounts.py` suite (55 tests) passes against a real Postgres DB.

## 2026-07-11 (10) — `compute_balances`'s `as_of` bound excluded an opening_balance transaction dated exactly on the boundary

**Context:** Immediately after shipping (9), user reported the new Opening/Closing balance fields showing "Opening: 0.00" for a Union Bank account whose Opening Balance transaction was clearly visible in the list, dated 01 Jan 2026 — for the "Jan 2026" period, whose `from_date` is also `2026-01-01T00:00:00Z`.

**Root cause:** `account_balance.py::compute_balances`'s `_bound` helper applies `Transaction.transacted_at < as_of` uniformly to income, expense, *and* `opening_balance` rows in one combined query. An opening_balance transaction dated at the exact same instant as `as_of` fails the strict `<` and gets silently dropped. This isn't a rare coincidence: the PDF parser (`parsers/banks/generic.py`) always dates a statement's opening balance at midnight on the statement's first day, and `import_router`'s date-only parsing (`datetime.strptime(date_str, "%Y-%m-%d")`) always lands on midnight — so any period whose `from_date` is the start of the account's first imported month hits this exactly. This is the same helper `dashboard.py`'s `_account_balances` and `_cashflow_by_account` call, so the bug wasn't limited to the Transactions page — it would have silently zeroed the same account's opening balance on the dashboard and cashflow chart's first bucket too, whenever that boundary condition was met. This is exactly the kind of shared-helper enforcement the user asked about in the previous exchange ("should this be enforced regardless of filters or where it's displayed") — the enforcement mechanism was already correctly centralized in one function, but that one function had the bug, so it was wrong everywhere at once.

**Decision:** Split the boundary treatment by transaction type instead of applying one bound to the whole income/expense/opening_balance query: `opening_balance` rows use `<=` (a pre-period seed is logically "as of" a boundary it sits exactly on), income/expense rows keep the strict `<` (so a transaction dated exactly at a period's start isn't double-counted in both "opening balance" and that period's own flow totals — the far more common case, since date-only imports frequently land on midnight). New `_ie_bound` in `account_balance.py` implements this as `(type == opening_balance AND transacted_at <= as_of) OR (type != opening_balance AND transacted_at < as_of)`, applied only to the combined income/expense/opening_balance query; the transfer-leg queries keep the original strict `_bound`.

**Affects:** `backend/app/services/account_balance.py`. Fix lives in the shared helper, so it also corrects `dashboard.py`'s `_account_balances` and `_cashflow_by_account` for the same boundary case, without touching either file. New regression test `test_opening_balance_dated_exactly_at_period_start_is_included` in `test_transactions.py` reproduces the exact reported scenario (opening_balance dated `2026-01-01T00:00:00Z`, queried with `from=2026-01-01T00:00:00Z`). Full `test_transactions.py`/`test_imports.py`/`test_accounts.py` (56 tests) passes against a real Postgres DB.

**Affects:** new `backend/app/services/account_balance.py`; `backend/app/routers/{accounts,transactions,imports,dashboard}.py`; `backend/tests/{test_accounts,test_transactions,test_imports,test_dashboard}.py`. No migration in this phase (column kept, unused). Not executed against a real database — validated via `py_compile` and explicit import-resolution checks only; a real pytest run against a test DB is still needed before this is considered fully verified.

## 2026-07-11 (11) — Period date-range boundaries treated a local calendar date as if it were already UTC

**Context:** After deploying (10), the user reported it "still wrong" — a Union Bank Opening Balance transaction, correctly dated 01 Jan 2026 00:00 IST, was appearing inside the "Dec 2025" filtered Transactions view. They then edited it, and it disappeared from *both* Dec 2025 and Jan 2026 — a direct SQL check on their production DB showed the edit had (correctly) converted 31 Dec 2025 7:30pm IST's time-of-day to UTC, but the *year* had silently stayed at 2026 (the datetime-local input's initial value carried the pre-edit year; editing only month/day/time doesn't roll the year back, a known trap of plain `<input type="datetime-local">` widgets) — a data-entry mistake, not an app bug, and unwound by re-editing.

**Root cause of the actual reported bug:** `Transactions.tsx` (and `Disputes.tsx`) built the `from`/`to` query params by taking `period-context`'s `start_date`/`end_date` — bare `YYYY-MM-DD` strings produced by `toIsoDate()`, which strips all timezone information — and reattaching a literal `'T00:00:00.000Z'`/`'T23:59:59.999Z'` suffix. That treats the local calendar date as if it were already a UTC date, which is only correct for users in UTC. For IST (UTC+5:30, confirmed as the user's timezone), "end of Dec 31 local" is actually `2025-12-31T18:29:59.999Z`, not `2025-12-31T23:59:59.999Z` — the naive construction extended the "Dec 2025" window nearly 5.5 hours into Jan 1 UTC, wide enough to catch a transaction whose true local date was Jan 1 but whose UTC instant (`2025-12-31T18:30:00Z`) still looked like "Dec 31" by the naive, timezone-blind comparison.

**Decision:** Added `toLocalStartOfDayISO`/`toLocalEndOfDayISO` to `period.ts` — both take the `ResolvedPeriod.start`/`.end` Date objects (already correct, since `resolvePeriod()` builds them with local-time constructors like `new Date(y, m, d)`) and call `.toISOString()` directly on a local-midnight/local-23:59:59.999 Date, letting the JS engine do the local→UTC conversion correctly for whatever timezone the browser is actually in — instead of manually reconstructing a fake UTC string from stripped-down date components. `PeriodProvider` now exposes these as `rangeStart`/`rangeEnd` on the context (alongside the existing bare-date `dashboardParams.start_date`/`end_date`, kept for consumers using date-only display or endpoints). `Transactions.tsx` and `Disputes.tsx` — the only two call sites using this naive pattern — now source `from`/`to` from `rangeStart`/`rangeEnd`.

**Verification note:** the dev sandbox this was fixed in genuinely runs with `getTimezoneOffset() === -330` (IST) — not a coincidence to rely on going forward, so the new regression test in `period.test.ts` asserts the *round-trip* property (parsing the produced ISO string back gives true local midnight/end-of-day) rather than a timezone-specific literal string, so it's meaningful on any runner.

**Explicitly not fixed in this pass, same root cause, flagged for the user to decide on:** `backend/app/routers/dashboard.py`'s `_period_window` custom-period branch has the identical bug independently on the backend side (`datetime(start_date.year, month, day, tzinfo=UTC)` from a bare `date` query param with no timezone information) — this is reachable from the Dashboard page, whose Account Balances/cashflow chart could show the same kind of month-boundary leak. `Budgets.tsx`/`BudgetDrawer.tsx`/`BudgetDetail.tsx`/`Splits.tsx`/`SplitsAll.tsx` all consume `dashboardParams.start_date`/`end_date` as bare dates too, passed to their own backend endpoints, which likely share the same date-only-query-param pattern. Fixing all of these consistently would mean widening several backend endpoints' query params from `date` to `datetime` and auditing each frontend caller — a larger, multi-file change not undertaken here since it wasn't the reported symptom.

**Affects:** `frontend/src/lib/period.ts`, `frontend/src/lib/period-context.tsx`, `frontend/src/pages/Transactions.tsx`, `frontend/src/pages/Disputes.tsx`, `frontend/src/lib/period.test.ts` (2 new tests, 15 total pass). `bun run build` clean; pre-existing `Transactions.test.tsx` failures (12, `usePeriod must be used inside PeriodProvider`) confirmed unrelated — same test-infra gap documented 2026-07-11 (6).

## 2026-07-11 (12) — Extended the timezone fix to dashboard.py, budgets.py, and Splits/SplitsAll (user: "we need to do it... timezone agnostic, converted right before returned from the API or converted to IST locally from the UI")

**Context:** Follow-up to (11), explicitly requested broader in scope. User's stated principle: the backend should be genuinely timezone-agnostic — it should never guess or assume a timezone — and any local-time conversion should happen exactly once, in the browser (which is the only place that actually knows the user's real timezone).

**Audit found the identical UTC-vs-local mistake in four more places**, none related to the frontend fix in (11):
1. `dashboard.py`'s `_period_window` custom-period branch — `datetime(start_date.year, month, day, tzinfo=UTC)` from a bare `date` query param, same as the bug already fixed in `account_balance.py`/`Transactions.tsx`.
2. `budgets.py` — three separate call sites (`list_budgets`'s activation-window filter and `_batch_spent` call, `_compute_current_spent`'s `_date_conds()`, `list_budget_transactions`) all did the same `datetime(y, m, d, tzinfo=UTC)` reconstruction from a bare `date` query param before comparing against `Transaction.transacted_at`/`Budget.activated_at` (both real timestamptz columns).
3. `Splits.tsx`/`SplitsAll.tsx` — client-side period filters did `s.expense_date.slice(0, 10)` / `s.created_at.slice(0, 10)` directly on a full UTC ISO timestamp, extracting the **UTC** calendar date rather than the user's local one, then comparing that against the local `start`/`end` boundary strings. Same failure mode as the original bug, just in the browser instead of at a query boundary.

**Decision — backend contract:** any endpoint filtering by a period boundary against a real timestamp column now takes a full `datetime` query param instead of a bare `date`, and does *no* server-side reconstruction of a UTC instant from date components — it trusts the instant it's given, because it has no way to know the caller's timezone and must not assume UTC. `dashboard.py::home_dashboard`'s `start_date`/`end_date` changed to `datetime | None`; `_period_window`'s custom branch now just returns them directly (`return start_date, end_date`, no `+ timedelta(days=1)` reconstruction — the caller supplies the already-correct exclusive boundary). `budgets.py::list_budgets` gained new `spent_from`/`spent_to: datetime | None` params used only for the timestamptz comparisons (transaction spend, `Budget.activated_at`), while keeping `from_date: date | None` unchanged for the one comparison that's genuinely date-only (`Budget.end_date`, a `DATE` column with no time component — no bug there, no fix needed). Removed the now-unused `to_date` param entirely rather than leaving dead code. `budgets.py::list_budget_transactions`'s `from`/`to` changed from `date` to `datetime` outright (no dual-purpose date column involved there).

**Decision — frontend contract:** `usePeriod()` now exposes three correct, pre-computed UTC instants alongside the existing bare-date `dashboardParams` (kept for display and any genuinely date-only comparison): `rangeStart` (local start-of-day), `rangeEnd` (local end-of-day, inclusive — for `<=`-style endpoints), `rangeEndExclusive` (start of the next local day — for `<`-style endpoints, matching `dashboard.py`'s and `budgets.py`'s existing exclusive-end convention rather than forcing every endpoint onto one convention). `Dashboard.tsx`, `Budgets.tsx`, `BudgetDrawer.tsx`, `BudgetDetail.tsx` now build their API-call params from these instead of `dashboardParams.start_date`/`end_date` directly. `Splits.tsx`/`SplitsAll.tsx`'s client-side filters now convert the transaction's full timestamp to a local date via `toIsoDate(new Date(...))` before comparing, instead of slicing the raw UTC string.

**Bug found and fixed as a direct side effect of unblocking `test_dashboard.py`** (see next paragraph): `_cashflow_by_account`'s Step 2 (net change per bucket) only summed `income`/`expense` types, never `opening_balance`. Combined with Step 1 (`compute_balances(as_of=period_start)`) correctly excluding an opening_balance transaction dated *after* `period_start`, an account created mid-period had its opening balance vanish from the per-account cashflow chart entirely — neither step ever counted it. Fixed by including `opening_balance` as a credit in Step 2's query, mirroring `account_balance.py`'s own `compute_balances` treatment. Caught by `test_dashboard_same_currency_transfer_credits_destination_balance`, which creates a second account mid-test (so its opening_balance is naturally mid-period) — this test existed before today but had never actually run.

**Test infrastructure fix, prerequisite for verifying any of the above:** `tests/conftest.py`'s `db_tables` fixture used `Base.metadata.create_all`, which only creates ORM-mapped tables — it silently skips raw-SQL objects defined directly in Alembic migrations, so `transaction_with_net_amount` (a view, migration 0027) never existed in the test DB. This made all of `test_dashboard.py` (18 tests) and `test_dashboard_net_expense.py` (5 tests) fail with `UndefinedTableError` regardless of any code change — flagged as pre-existing and out of scope twice already this session (entries 9 and the completed.md note for this task), but today it directly blocked verifying the dashboard.py fix above, so fixing it became load-bearing rather than optional. Fixed by executing the view's `CREATE OR REPLACE VIEW` SQL by hand in the fixture after `create_all` (not by running full Alembic migrations in tests — simpler, and this is the only such object currently in the schema). Doing this surfaced three more pre-existing test bugs from last session's Phase 1 balance refactor, never caught because these tests literally could not run before: `test_dashboard_empty_state` assumed a literal empty transaction table (now `create_account` seeds a real opening_balance row); `test_dashboard_account_balances_as_of_period_end` and `test_dashboard_same_currency_transfer_credits_destination_balance` needed bare-date params updated to full instants once `home_dashboard`'s contract changed. Fixed all three.

**Alternatives considered:** running real Alembic migrations against the test DB instead of hand-copying the view SQL — more correct in the abstract (can't silently drift from the real migration), but a bigger, riskier change (async-engine/Alembic integration, migration-runner overhead on every test) for a single view; deferred unless more raw-SQL migration objects appear.

**Affects:** `backend/app/routers/{dashboard,budgets}.py`, `backend/tests/conftest.py`, `backend/tests/test_dashboard.py` (3 tests fixed); `frontend/src/lib/period.ts` (new `toLocalExclusiveEndISO`), `frontend/src/lib/period-context.tsx`, `frontend/src/pages/{Dashboard,Budgets,BudgetDetail,Splits,SplitsAll}.tsx`, `frontend/src/components/drawers/BudgetDrawer.tsx`, `frontend/src/api/budgets.ts`, `frontend/src/pages/Dashboard.test.tsx` (updated a hand-built `PeriodContext` mock to match the new required fields), `frontend/src/test/handlers.ts` (dashboard mock now mirrors the real backend's `period_end = end_date - 1 day` exclusive-boundary contract). Full backend suite: 486 passed, 8 failed (all pre-existing/unrelated — `test_export.py`, `test_cli.py`, `test_import_archive.py`, `test_payment_methods.py`, `test_reports_query.py`), 7 skipped. Full frontend suite: 466 passed, 64 failed (exactly the pre-existing `ToastProvider`/`PeriodProvider` test-infra gap from 2026-07-11 (6), confirmed via `git stash` — no new failures).

## 2026-07-11 (13) — Investigated the 8 remaining "pre-existing" test failures instead of leaving them flagged; found the export/import feature was completely broken in production

**Context:** User asked, reasonably, whether the 8 failures flagged as "pre-existing, unrelated" across entries (9)–(12) should actually be fixed or the tests updated — rather than continuing to wave them off as out of scope. Investigated each one individually instead of assuming.

**Real product bugs found (not test staleness) — the data-export/import feature (`POST /export`, `POST /import-archive`, `python -m app.cli export-archive`/`import-archive`) was fully broken end to end:**
1. `export_worker.py::_EXPORT_TABLES` referenced `"llm_activity_logs"` (plural) — the real table (migration `0015_llm_activity_log.py`, model `LLMActivityLog.__tablename__`) is `llm_activity_log` (singular). Every export hit `UndefinedTableError` on this line and failed outright — this bug shipped and would have broken every real export the user ever tried. Same typo duplicated in `_USER_ID_TABLES` (`routers/export.py`) and `user_id_tables` (`cli.py`)'s remap sets.
2. `cli.py::_import_archive` and `routers/export.py::import_archive` both wrapped their insert loop in `async with session.begin():`, but an earlier query on the same session (`_find_user`'s SELECT / the pre-import transaction-count guard) had already auto-begun a transaction — SQLAlchemy 2.0 async sessions autobegin on first use. Calling `session.begin()` again raised `InvalidRequestError: A transaction is already begun on this Session` — import failed unconditionally, before inserting a single row. Fixed by removing the explicit `begin()` and committing/rolling back manually.
3. Export flattens every `UUID`/`Decimal`/`date`/`datetime` value to a string for JSON (`_serialize`). Import never reversed this — it bound the JSON-decoded strings straight into a raw `INSERT ... VALUES (:k, ...)`, and asyncpg (unlike psycopg2) requires the exact Python type for these columns, not a string literal it could implicitly cast. Every table with a timestamp, decimal amount, or UUID column would fail. Fixed with a new `deserialize_row(table_name, row)` in `export_worker.py` that looks up each column's real type via `Base.metadata.tables[table_name].columns[col].type.python_type` (every export table is ORM-mapped, so this is exact, not a guess from string shape) and parses accordingly.
4. `user_settings` has exactly one row per user, auto-created at signup (`_create_user`/`/auth/setup`/accept-invite all do this). Importing the archived `user_settings` row for a target user that (by definition, since they must already exist to import into) already has one always collided on the `user_id` primary key. Fixed by deleting the target's existing row before inserting the archived one, in both import paths.
5. `payment_method.py`'s `PaymentMethodCreate` validator lost its "upi_app is required when type is upi" half in commit `467bc3b` ("feat: implement hard-delete functionality for piggy banks and splits...") — an unrelated commit that had nothing to do with payment methods; almost certainly an accidental find/replace or merge artifact, not an intentional simplification (confirmed via `git show` — the diff only removed those two lines, renaming the validator and dropping the check). Restored it. The other direction (`upi_app` set when type isn't `upi`) survived and was still enforced, which is why this wasn't caught by anything obviously breaking — accounts could just silently create UPI payment methods with no app specified.

**Genuinely stale tests, updated to match current (better) behavior, not a regression:**
- `test_missing_user_id_rejected` (now `test_missing_user_id_auto_scoped`) asserted `SELECT * FROM accounts` (no explicit `user_id` filter) gets rejected with 400. The actual, current design in `reports.py::_inject_user_id_filter` is better than that: it rewrites the query AST to inject `table.user_id = :user_id` automatically for every table that has one, for every nested SELECT/CTE/subquery — so a query without an explicit filter is auto-scoped, not rejected. That's a stronger safety property (impossible to forget), not a missing feature. Rewrote the test to assert the actual (correct) behavior: 200, results scoped to the caller.
- `test_export_contains_only_own_data` and `test_roundtrip_export_import` both called `POST /auth/setup` twice to create two users — but `_assert_no_users_exist` makes that endpoint single-use by design (this is a genuinely single-user, self-hosted app; a second user only exists via the invite flow). Switched both to the already-established `register_second_user` helper (`tests/_helpers.py`, already used by `test_dashboard.py`).
- `test_trigger_export_falls_back_inline`, `test_download_export_archive`, and (transitively) `test_export_contains_only_own_data`/`test_roundtrip_export_import` all assume "Redis is unreachable → job runs inline and finishes immediately." That's an environment precondition, not something the test enforced — this sandbox has a real, reachable Redis (`infra-redis-1`), so `arq.create_pool()` actually succeeded, the job enqueued for a worker that isn't running, and it stayed `"pending"` forever. Added `_force_redis_unavailable()` (mocks `app.routers.export.arq.create_pool` to raise) so these tests are deterministic regardless of what's actually reachable at `REDIS_URL`, matching the pattern the file's own passing test (`test_trigger_export_returns_job`) already used for the opposite case.
- `test_roundtrip_export_import` (in `test_import_archive.py`) still failed after all of the above with a `409 UUID conflict in accounts` — which turned out to be the UUID-conflict guard working *correctly*: it blocks importing a row whose id already exists anywhere in the table, and the source user's own account (same id, obviously) was still live in the same database. That guard is a real safety feature (without it, re-importing into the same live database would silently duplicate/collide primary keys) — the test's "roundtrip within one live database, source data still present" isn't how the feature is meant to be used (real use case: migrate to a fresh, empty install). Updated the test to hard-delete the source account (and its transactions, for the FK) before importing, simulating "this data no longer lives here."

**Affects:** `backend/app/workers/export_worker.py` (table name fix, new `deserialize_row`), `backend/app/cli.py`, `backend/app/routers/export.py` (both: table name fix, `session.begin()` fix, `deserialize_row` wiring, `user_settings` collision fix), `backend/app/schemas/payment_method.py` (restored validation), `backend/tests/{test_export,test_import_archive,test_reports_query}.py`. Full backend suite: **494 passed, 0 failed, 7 skipped** — every test in the repository passes for the first time this session (previously 486/8/7).

## 2026-07-12 (14) — PDF import dates hardcoded UTC instead of the user's local calendar day

**Context:** User reported "Opening: 0.00" persisting for the Year 2026 view across *all* accounts, not just one. Verified the frontend was sending the exact correct instant (`from=2025-12-31T18:30:00.000Z`, precisely Jan 1 2026 00:00 IST) and confirmed the `_ie_bound` `<=` fix (2026-07-11 (10)) was genuinely deployed (`grep` inside the running `infra-api-1` container). The stored `transacted_at` for the Union Bank opening_balance transaction was `2026-01-01 00:00:00+00` — UTC midnight, not `2025-12-31 18:30:00+00` (IST midnight in UTC) — 5.5 hours after the correct boundary, so `transacted_at <= as_of` failed and the transaction was excluded.

**Root cause:** `imports.py::_record_to_transaction` — `datetime.strptime(raw_date, "%Y-%m-%d").replace(tzinfo=UTC)`. A bank statement's date field ("Opening Balance as of 01 Jan 2026") is a calendar date with no time-of-day, meant in the user's own local timezone. Attaching `tzinfo=UTC` directly treats it as midnight UTC — for any timezone ahead of UTC this is later than the user's real local midnight, the same class of bug fixed repeatedly elsewhere this session (2026-07-11 (11), (12)), but this time baked into an already-imported transaction rather than a live request's query boundary. This is the *only* remaining instance of this pattern found in the import pipeline — confirmed via a grep across `app/parsers/`, `app/services/`, and `app/routers/*.py` for `strptime` combined with a UTC attachment; `dedup.py`'s one other `strptime` call produces a bare `.date()` with no timezone concern.

**Decision, and the underlying principle the user stated explicitly:** "anything sent from the UI should be in IST and UI displays must be in IST; only the backend must be timezone agnostic." A PDF import has no live UI request to source a correct instant from (it's a server-side parse of an uploaded file, not a browser-originated call) — so the backend can't simply "trust the caller's instant" the way it does for `transactions.py`/`dashboard.py`/`budgets.py`'s query params. The only way to stay timezone-agnostic here (not hardcode a timezone) while still producing a correct instant is to use the user's own stored preference: `UserSettings.timezone` (already a column, defaulting to `"Asia/Kolkata"`, previously written but never read anywhere in the codebase). New `_get_user_timezone(session, user_id)` looks it up; `_record_to_transaction` now takes `tz_name` and does `datetime.strptime(raw_date, "%Y-%m-%d").replace(tzinfo=ZoneInfo(tz_name)).astimezone(UTC)` instead of hardcoding UTC. This isn't "the backend assumes IST" — it's "the backend asks the user's own configuration," which happens to currently be IST but isn't hardcoded as such.

**Affects:** `backend/app/routers/imports.py` (both `confirm_records` and `replace_existing` call sites now fetch and pass `tz_name`). New regression test `test_confirm_localizes_date_to_user_timezone` in `test_imports.py` asserts a statement dated `"2025-01-15"` lands at `2025-01-14T18:30:00Z` (Asia/Kolkata local midnight), not `2025-01-15T00:00:00Z`. Full backend suite: 495 passed (up from 494), 0 failed, 7 skipped.

## 2026-07-12 (15) — Transaction filters reset when navigating to edit and back

**Context:** User reported that filters applied on the Transactions page (`?txn_type=income&account_id=...`) get lost whenever they open a transaction to edit it and return. Filters do correctly round-trip through the URL (confirmed directly — `applyFilters()` → `pushSearch()` writes `txn_type`/`account_id`/etc. to `/transactions`'s own search params, and `Transactions.tsx` reads them back consistently under the same keys). The actual break: editing a transaction navigates to a *different route*, `/transactions/new?editId=<id>` (`TransactionFormPage`), which on both "Back" and successful save called `navigate({ to: '/transactions' })` — a fresh push to a bare URL with no search params at all, discarding whatever filters were active on the page the user came from.

**Decision:** `TransactionFormPage` is only ever entered from the Transactions list (confirmed — its three navigation call sites, "+ New" and the two edit-pencil buttons, all live in `Transactions.tsx`), so returning via `router.history.back()` (TanStack Router's `useRouter().history`) instead of a fresh `navigate({ to: '/transactions' })` naturally restores the exact previous URL — filters, sort, and pagination included — with no need to thread search-param state through the edit flow by hand. Simpler and more robust than the alternative (explicitly carrying the previous page's search params forward through the edit route and back).

**Affects:** `frontend/src/pages/TransactionForm.tsx` (both the "Back" button and post-submit navigation). `frontend/src/pages/TransactionForm.test.tsx` updated to mock `useRouter().history.back` instead of `useNavigate`. `bun run build` clean; full frontend suite unchanged at the pre-existing 64-failure ToastProvider/PeriodProvider baseline (no new failures).

## Classic UI overhaul — A5 dashboard and domain review composition

Register the dashboard layout and skeleton beside the Classic shell with a typed view model. Keep API requests, period selection and derived balances in the shared page/model; the layout consumes the data and composes domain widgets. Extract a comparison dialog that preserves the existing backdrop and confirmation behavior, and retain report-specific presentation and query/grid ownership so the Classic report editor and persistence behave as before. Test fixtures use the application providers and exercise the replacement confirmation.

## Classic design separation — persistent shell and typed renderer slots

Maintain the application shell as a stable controller-owned DOM tree whose class contract and navigation renderers come from the active design. Native actions, inputs, field labels and Radix overlay class contracts are design-owned, allowing styling updates without remounting controlled fields or dialogs. Feature controllers own API state, draft state and mutation callbacks; distinct route/form compositions consume typed renderer models. A design may override individual slots while the existing Classic renderer serves as a fallback. Structural overrides preserve their owning controller state; nested component state must remain in a stable owner when a parent renderer is replaced.

## Classic design separation — stable feature ownership and renderer boundaries

Extend the renderer map across nested forms, drawer features, charts and generic UI components while preserving typed props and fallback Classic implementations. Move route and feature API mutations and validation into headless controllers, and move chart data adaptation into pure models. Full-page and inline financial form drafts and the report editor are owned by route controllers, and independent entity drawers mount outside the replaceable route view. The persistent drawer, dialog, toast and native field styling contracts keep shared input and Radix state mounted while designs change. Six test-only renderer switches exercise controller state, query data, real fixture mutation, full-page and drawer drafts and active notifications. Structural renderer changes must keep nested controller owners stable or hoist their draft models into the persistent parent; arbitrary future compositions still require their own interaction checks. Apply lint import boundaries across future design implementations and controllers.

## Classic PR review — CSS-first reusable composition

The owner requested reusable atoms, molecules and generic components that compose domain components and screens. Ordinary components now expose stable semantic classes and state/variant attributes, with all theme-specific declarations in the Classic stylesheet. The document root selects CSS; it does not select per-button, input, dialog, table or transaction renderer implementations. Radix behavior and state stay in the shared shell. TransactionRow accepts one transaction plus display values and callbacks; ResponsiveTable owns table structure, while responsive CSS arranges the same row as a mobile card. The feature controller remains responsible for query state, URL filters, financial formatting and mutations. Use separate renderers only where distinct layout composition is genuinely necessary. Existing renderer slots for unmigrated features are transitional. The migration tree and sequence are in [component-architecture.md](../plans/component-architecture.md).

## CSS-first shared widgets and transaction forms

Move ordinary generic and transaction renderers into canonical modules and retire forwarding files. Shared selection controls expose selected-state attributes; calendar classNames and progress-ring tones are semantic theme contracts. DataTable emits each row and action once, with responsive CSS providing mobile field labels. Preserve the current period picker behaviors and Classic visual styles.

## CSS-first financial domain compositions

Canonical domain components consume independent controller data and callback contracts. Financial collections use independent row/card presentations; their shared shell and form primitives stay in the UI library. Progress bars and balance/status tones are semantic data attributes; user-selected entity colors remain dynamic data. Theme tests now verify ordinary financial components remain mounted while the document theme changes.

## Classic CSS-first architecture completion

Retire the application-wide renderer registry once ordinary shared and domain compositions have canonical implementations. Keep the dashboard and decorative backdrop as explicit structural design variants. The stable root theme scope controls all ordinary visual contracts, including chart series colors and semantic status attributes. A shared page-frame kind and canonical application shell provide stable mounting and responsive styling across themes. Enforce domain and theme independence for generic UI and separate fetching from presentation with lint boundaries.
