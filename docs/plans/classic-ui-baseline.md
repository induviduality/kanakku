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
