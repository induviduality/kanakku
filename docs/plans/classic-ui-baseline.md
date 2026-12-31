# Classic UI baseline

Starting commit: `b872045` (merged UI overhaul plan).

Validation on Windows using the existing `frontend/bun.lock`, installed dependencies and Bun 1.3.14, before any UI refactoring:

| Check | Baseline result |
| --- | --- |
| `bun run build` | Pass, with existing bundle-size/Browserslist warnings. Vite native processes require execution outside the restricted sandbox on this host. |
| `bun run lint` | 78 errors, 17 warnings (existing test mocks, unused values, React refresh exports, hooks and other lint findings). |
| `bun run test` | 308 passed, 222 failed; 46 passing and 28 failing files. Existing failures include missing Toast/Period providers, incomplete API mocks, and mismatched assertions. This current baseline supersedes the earlier 64-failure count. |
| Mobile Playwright (`--project=mobile-chrome`) | 4 passed, 1 failed: login submit target is 36px high against the existing 44px assertion. |
| Real API critical-path Playwright | Pending isolated real-API preview; not run against production. |

## Visual reference

Captured locally using the existing mock API, `VITE_DEV_MODE=bypass-auth`, fixed local date 15 June 2026, timezone Asia/Kolkata, 1440×900 and 360×780 viewports, and disabled screenshot animations. Guest pages use a separate development server with mock API and auth bypass disabled. Reference screenshots include the dashboard, primary entity collections, create forms, settings, import and report lists, guest screens, and tag create/confirmation dialogs. The mocked Splits overview already renders an error (`Cannot read properties of undefined`), captured as a known baseline issue; pending/history and real-API detail fixtures require further coverage.

The visual baseline files are stored locally in the session's `classic-baseline` screenshot directory. They use development fixtures only. Full detail route, loading/error and real-API state coverage remains a requirement for the final Classic approval gate.

## Extraction map

Use `ui-overhaul.md` sections 2 and 3 for the route/feature inventory. Begin with the existing Classic CSS tokens and reusable controls; preserve variant classes and markup during extraction. Migrate matching components in small batches and compare against the baseline. Do not treat the pre-existing failures as successful checks; investigate any new or changed failures and fix those attributable to the refactor.

## A1 initial slice verification

- `bun run build`: passes, with the same existing size and Browserslist warnings. Production output excludes the development gallery entry.
- Changed-file ESLint: passes. Entire frontend suite: 309 passed / 221 failed (one baseline AppLayout failure resolved by authenticating the test fixture); Tags/Payees still need test provider and stale expectation updates as part of feature migration.
- Desktop and mobile snapshots for dashboard, login, payees, tags, new transaction, tag create and tag confirm (14 comparisons) use the same fixed date, viewport and mock fixtures. Comparing RGB screenshot differences above intensity 8, 12 files are 0.000% changed, login mobile is 0.001%, and dashboard desktop is 0.051%. No structural visual change was identified.
- Browser smoke test on the mock API: create/delete tag, success feedback, confirmation cancel, payee search, and opening/closing the payee detail drawer all work. Full real-API flows and broader screenshot coverage remain pending.
- Component gallery: run the existing Vite development server and open `/ui-gallery.html`. It renders native shared controls and the existing confirmation/empty patterns independently of authentication and has no application data dependency.

## A1 native control migration verification

- Build passes. Full unit test JSON comparison against the first A1 slice: 309 passed, 221 failed, identical failed test names and no new failures.
- Desktop/mobile comparisons for login, dashboard, transactions/list and create, accounts, tags, budget/goal/subscription create and upload: 20 screenshots, maximum changed pixels above intensity 8 was 0.153%. Other captured forms and list views are unchanged above this threshold. Screenshots used the same local date, timezone and fixture settings.

## A2 shared components verification

- Production build and targeted ESLint pass. Ten existing test files passed (51 tests), covering Radix confirmations/drawers/entity modals, progress rings/bars, period picker, transaction row, password control, login and setup.
- Desktop/mobile comparison for dashboard, login, accounts, payees, budgets, goals, transaction and subscription create: 16 screenshots, maximum changed pixels above intensity 8 was 0.036% (desktop dashboard).

## A3 template and CRUD verification

- Build and changed-area lint pass. All 24 desktop/mobile comparisons for guest, CRUD, settings and financial create/list screens show 0.000% changed pixels above intensity 8; an initial accounts loading capture was repeated after content rendered.
- Unit suite after adding real toast/period providers to `renderWithQuery`: 435 passed / 95 failed, 128 previous test failures resolved and two new failures due only to viewport presence. The null-render assertions now query the actual dialog or render the pure tooltip without providers; separate run confirms all 13 tests in those two suites pass. Full-suite repeat will follow A4.

## A4 financial feature verification

- Build passes; targeted feature/UI lint passes with three pre-existing hook warnings. Full suite 442 passed / 88 failed, zero new failure identities versus A3 and seven prior failing tests resolved.
- Mock browser smoke verifies inline goal, subscription and recurring budget creation with success feedback, transaction URL filter application, quarter selection, split list and earmark empty state. No production API contacted.
- Comparable desktop/mobile financial screens: maximum changed pixels above intensity 8 was 0.167% excluding split and earmark routes whose earlier mock captures showed errors due to absent fixture fields/handler. Those mock fixtures were corrected, and detail-route reference images were also captured. Real API verification remains part of the Classic gate.


## A5 and A6 final local validation

| Check | A0 | Final |
| --- | --- | --- |
| Production build | Pass | Pass |
| Frontend tests | 308 passed / 222 failed | 470 passed / 60 failed |
| Full lint | 78 errors / 17 warnings | 70 errors / 16 warnings |
| Mobile Playwright | 4 passed / 1 failed | 4 passed / 1 failed |
| Review/report targeted tests | Existing fixture failures | 28 passed / 0 failed |

The final 60 failed test names are all present in the initial A1 and A4 JSON reports; the final run resolves 28 additional failures versus A4. Remaining failures are concentrated in pre-existing transaction, split, CRUD and navigation assertions or incomplete fixtures. The mobile failure is the existing login submit target (36px, expected 44px). The full lint result still contains pre-existing findings. The A5 extracted features, design registry, UI modules and relevant updated tests passed targeted lint.

All 60 baseline screenshots were recaptured at fixed time and matching viewports. At intensity 8, 53 screenshots show 0.000% difference and three comparable images show at most 0.167% difference (desktop dashboard and pending splits). The four split/earmark screenshots show larger differences caused by the A4 mock-only fixture corrections documented above; the baseline split screen errored and the earmark list had no mock endpoint. This does not establish real-API parity for these features.

Fixture-only desktop/mobile browser flows passed tag creation and delete confirmation, import selection/confirm, and report widget editor opening. Financial smoke passed goal, subscription and recurring budget creation, transaction URL filtering, quarter selection, split and earmark states. The full suite passes the dashboard, period and recurrence, recovery, portability, import review, reports and widget tests. No application API contract, backend, dependency lockfile or Whimsy reference file was changed.

Local artifacts: classic-a6 contains 60 comparable screenshots, four additional interaction/detail screenshots and the mobile Playwright failure evidence. The session's classic-a1/gate-results.json contains the full final unit test results.

**Gate status:** local validation is complete; Classic approval remains pending. Docker is unavailable on this host, so real-API end-to-end tests, authenticated idle timeout, actual financial persistence and boundary cases, and export/import roundtrip remain to be checked on an isolated seeded preview. User validation is required before starting Whimsy.


## A7 — Classic design-separation validation

| Check | A6 Classic gate | A7 separation |
| --- | --- | --- |
| Production build | Pass | Pass |
| Frontend tests | 470 passed / 60 failed | 476 passed / 60 failed |
| Full lint | 70 errors / 16 warnings | 62 errors / 11 warnings |
| Mobile Playwright | 4 passed / 1 failed | 4 passed / 1 failed |
| Design-switch regression tests | Not present | 6 passed / 0 failed |

The final 60 failing test identities exactly match A6. No architectural boundary lint violations remain. The existing 36px mobile login tap target versus the 44px assertion persists.

Compared the 60 baseline screenshot states directly with A6, which uses the same corrected split and earmark fixtures. Fifty-nine match exactly above intensity 8. The desktop dashboard differs by 0.005% of pixels. Additional import and report interaction screenshots were captured. An asynchronous mobile import comparison was reviewed before/after confirmation and recaptured in the selected state; the remaining difference is localized to the controls/table capture state. Desktop/mobile mock review and financial smoke checks passed for confirmations, toast, import selection/confirmation, the report editor, goal/subscription/recurring budget creation, transaction filtering, quarter selection, splits and earmarks.

The six design-switch tests cover shell and open portal identity, a replacement financial form renderer, a replacement route renderer with a cached query and fixture mutation, an entire goal form page with an unsaved draft, a replacement page and split form behind a persistent open drawer, and active toast styling. No real alternative design is included. The actual Whimsy implementation must exercise its structural overrides against these same contracts and keep nested controller owners stable when changing presentation.

Artifacts are stored in the session's classic-separation-final screenshot directory and classic-separation-foundation/verified-results.json. Real-API validation is still pending because Docker is unavailable on this host. No backend code, dependency lockfile or Whimsy file changes were made.

## Owner approval

The owner ran the isolated Pi branch preview of the completed Classic refactor and confirmed that it works as expected. Classic is approved for the refactor PR. The owner did not report individual results for the outstanding real-API edge cases. Whimsy work begins after the Classic PR is merged.
