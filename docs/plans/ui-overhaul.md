# Kanakku UI overhaul implementation guide

The Classic PR review refined the implementation architecture. [CSS-first component architecture](component-architecture.md) defines the canonical folder structure, stable semantic CSS contracts and migration order. It supersedes the broad renderer-slot strategy for ordinary components described in the earlier phase notes.

## 1. Objective and release gates

Make the frontend composable enough to support Classic, Whimsy v1, and subsequent design systems while sharing financial logic, forms, screen patterns, and feature components. The reference export is `design-ideas/whimsy-v1/`.

Work is divided into two independently validated milestones:

1. **Classic refactor.** Extract and consolidate the UI architecture while preserving Classic's appearance, layout, navigation, interactions, data, and supported workflows. Complete and validate this milestone before introducing any Whimsy styles or appearance switching.
2. **Whimsy integration.** Implement the second design against the validated shared architecture, introduce runtime switching, and implement the agreed period picker enhancements.

The implementation starts on a new branch from master after this planning PR is merged. Review and commit each phase independently. Follow `docs/CLAUDE.md` for build validation, decisions, milestone notes, and completion records. Record any approved changes to the scope there. The design export remains the visual reference throughout.

## 2. Current UI inventory

The existing application uses React 19, Vite, Tailwind 4, Radix primitives, TanStack Router and Query, Recharts, React DayPicker, NumberFlow, and React Grid Layout. There are 34 page modules and 38 explicitly registered child routes in `frontend/src/router.tsx`; create/edit routes often share a module.

| Existing surface | Shared template | Feature components to extract or reuse |
| --- | --- | --- |
| Dashboard | Dashboard layout | Balance summary, metrics, account list, cash flow, budget and goal widgets, recent activity |
| Transactions | Collection | Transaction row/table, filters, pagination, selection and bulk actions |
| TransactionForm | Form | Transaction form, account/payee/category/tag pickers, amount and date fields |
| Accounts | Collection, detail drawer | Account card/group, account details/form, payment methods |
| Payees | Collection, detail drawer | Payee form and details |
| Categories | Collection tree | Category tree, category form and picker |
| Tags | Collection | Tag row/form and chip |
| Budgets | Collection | Budget card, progress meter, recurrence and scope controls |
| BudgetDetail, BudgetForm | Detail, form | Budget details, common budget form, linked transactions |
| Splits, SplitsAll | Collection with sections | Split card/row, status, pending/history lists |
| SplitDetail | Detail | Share rows, settlement rows/forms, split form |
| Subscriptions, SubscriptionDetail, SubscriptionForm | Collection, detail, form | Subscription card/status/details/form and recurrence fields |
| PiggyBanks, PiggyBankDetail, PiggyBankForm | Collection, detail, form | Goal card/progress/details/form, contribution list and form |
| Earmarks | Collection, detail drawer | Earmark overview, card, editor and account/goal relationships |
| Imports, ImportUpload, ImportReview | Collection, form, review | Batch card, upload field, record editor, review table, duplicate resolution and bulk actions |
| Disputes | Review | Duplicate comparison and resolution components |
| Reports, ReportDashboard | Collection, widget dashboard | Report card, widget frame/editor/renderer, SQL editor, schema reference, draggable grid |
| RecentlyDeleted | Collection | Deleted entity row and restore action |
| Settings | Settings | Setting sections, setting rows, settings form |
| SettingsLLMActivity | Collection | Log summary, status, filters and table |
| SettingsDataExport, SettingsDataImport | Settings/form | Export and upload controls, operation result feedback |
| Login, Setup, AcceptInvite | Guest layout | Authentication header and form frame |

Current shared building blocks include `DataTable`, `Drawer`/`DrawerRow`/`DrawerSection`, `EntityModal`, `ConfirmDialog`, `InfoDialog`, `EmptyState`, `Autocomplete`, `MultiAutocomplete`, `PasswordInput`, `TransactionPicker`, `TransactionRow`, `PeriodPicker`, and the toast provider. Preserve their working contracts while consolidating them.

High-value duplicate implementations are progress rings (PiggyBanks, PiggyBankDetail, PiggyBankDrawer, BudgetDrawer, dashboard), subscription/goal/budget create and edit forms, split cards/status/share/settlement content, detail-page and drawer content, budget transaction mapping, account payment method views, and repeated dialog frames, headers, fields, filters and empty/loading states. Confirm actual behavior and differences when extracting each implementation.

## 3. Target composition model

```mermaid
flowchart TD
    A[Design tokens and scoped styles] --> B[Atoms]
    B --> C[Molecules]
    C --> D[Generic components]
    D --> E[Screen templates]
    D --> F[Feature components]
    F --> G[Route pages]
    E --> G
    H[API hooks and feature logic] --> F
    H --> G
    I[Design provider and optional renderers] --> A
    I --> G
```

### 3.1 Folder responsibilities

```text
frontend/src/
  api/                     # API contracts and query hooks
  lib/                     # shared financial, period, auth and formatting logic
  ui/
    atoms/                 # reusable basic controls and presentation
    molecules/             # small compositions
    components/           # collections, overlays, forms and charts
    templates/            # reusable screen frames
  features/
    accounts/              # feature-specific UI, hooks and adapters
    transactions/
    budgets/
    splits/
    ...
  designs/
    provider.tsx           # application-level design selection
    types.ts               # minimal shared design contracts
    classic/
      styles/
      layouts/
    whimsy-v1/             # introduced only in the second milestone
      styles/
      themes/
      layouts/
      components/          # optional structurally distinct renderers
  pages/                   # route-level composition, feature state and orchestration
  router.tsx
```

Move code incrementally as it is extracted. Avoid an initial bulk move or maintaining two copies of every UI component. Existing imports can use forwarding exports during migration and be cleaned up once callers move. Shared UI code imports no feature or API modules; feature components compose UI and API hooks; pages assemble feature components and templates. Design-specific renderers accept typed data, state and callbacks through the same contracts.

### 3.2 Foundations and atoms

Reuse the existing `--kk-*` variables and Tailwind semantic utilities. Expand token coverage only as required, including foreground/background, accent, semantic status, borders, spacing, typography and number style, radius, elevation, focus states, motion, chart colors and layout density. During Classic refactoring capture existing per-variant styles faithfully. Do not normalize visually different variants until their equivalence has been established.

| Family | Proposed atoms |
| --- | --- |
| Actions | Button, IconButton, ActionLink |
| Inputs | Input, TextArea, Select, PasswordInput, Checkbox, Radio, Switch, FileInput |
| Text | Heading, Text, Money, Icon, IconTile |
| Feedback | Badge, Chip, Skeleton, Spinner, Divider |
| Visualization | ProgressBar, ProgressRing |

Use native buttons and inputs for simple accessible semantics, styled by shared component classes. Use Radix Primitives for stateful compound interactions, including dialogs, tabs, menus, popovers, selections and toggles where appropriate. Existing Radix dependencies should be reused. Add missing packages only when a concrete component needs them. Retain Lucide, Recharts, NumberFlow and React Grid Layout as the existing engines. Do not adopt a pre-styled component framework.

### 3.3 Molecules

Extract `FormField` (label, control, help/error), `FieldGroup`, `SearchField`, `SegmentedControl`, `FilterChip`, `StatValue`, `EntityHeading`, `StatusLabel`, `KeyValueRow`, `ActionMenu`, `Pagination`, `EmptyState`, and `ErrorState`. Use semantic component variants for tone, hierarchy, density, selected state and size. Use slots and children for complex composition. Keep domain-specific mappings (such as a subscription status) in the feature layer.

### 3.4 Shared components

| Family | Shared components and contracts |
| --- | --- |
| Collections | DataTable (typed columns, rows, keys), EntityList, EntityGrid, GroupedList, CollectionToolbar, FilterBar, BulkActionBar, Pagination |
| Surfaces | Card, Widget (title, actions, body/footer), ScrollRail |
| Overlays | Dialog, Drawer, Sheet, ConfirmDialog, InfoDialog, Popover, Menu, Tooltip, Toast viewport |
| Selection | Autocomplete, MultiSelect, EntityPicker, generic date/period controls |
| Charts | ChartContainer, legends/tooltips, area/line/bar/ring renderers; retain chart-specific calculation and data mapping in features |

Use a single overlay behavior per kind, with Radix focus management, keyboard support, labels, dismissal and portals. Confirmations must continue to protect destructive operations and preserve existing errors and toasts. Collection components present supplied rows and controls; filtering, paging, mutations and data fetching stay with the consuming screen or feature hook. Do not build a universal CRUD engine.

### 3.5 Screen templates

| Template | Composition and ownership |
| --- | --- |
| CollectionPage | Header/actions, optional summary and toolbar, content slot, pagination, loading/empty/error states; table/list/grid supplied by feature |
| DetailPage | Entity heading, primary metric/status, actions, sections, related items/activity; share the actual detail body with drawers |
| FormPage | Title, field sections, validation feedback, submit/cancel area; form body reused in drawer/modal/page with shared controller |
| ReviewPage | Summary counts, status filters, queue/content, comparison and bulk action slots; review transitions belong to feature |
| SettingsPage | Sectioned settings, rows, navigation/action slots |
| GuestLayout | Authentication page frame; existing auth handling stays in route/app shell |
| Dashboard layout | Composition of widget slots; Classic and Whimsy can arrange different supported widgets |

Start with concrete repeated screen shapes. Keep templates slot-based. Extract a new shared abstraction when two or more consumers have a genuinely matching responsibility. Preserve differences such as category hierarchy, recurrence scope, report widget editing and import review state in feature components.

## 4. Milestone A — Classic refactor

All phases in this milestone preserve existing Classic styles, structure and interaction. New period presets, manual date entry changes, Whimsy colors and appearance controls belong to milestone B.

### A0 — Baseline and inventory

- [ ] Start from the merged master and record the starting commit, frontend dependency lockfile and reference seed/database mode.
- [ ] Run `bun run build`, `bun run lint`, `bun run test` and relevant Playwright tests from `frontend/`. Capture existing failures by name and reason so later results can be compared. Existing provider-related test failures are documented in project history; check their current status before assuming the same baseline.
- [ ] Use mock/dev seed data to capture representative desktop and mobile screenshots covering every template, guest screens, major financial forms, overlays, error/empty/loading states and navigation. Keep data and viewport deterministic for comparisons.
- [ ] Create an extraction checklist linking old component/file to the intended shared component or feature. Identify any meaningful behavior differences before consolidating.

Exit: baseline and explicit exceptions recorded; no presentation changes.

### A1 — Classic foundations and basic atoms

- [ ] Introduce the Classic design registration and stable root-level token scope, with Classic as the only active implementation.
- [ ] Separate truly shared CSS reset/utilities from Classic-specific appearance and decorative shell styles. Preserve CSS cascade, animation names and defaults; account for Radix content portaled to `body`.
- [ ] Introduce atom contracts with Classic's existing sizes, focus, hover, disabled and destructive variants. Adapt current styled classes and replace raw JSX incrementally, preserving computed styles.
- [ ] Centralize icon usage and money display without changing amount formatting, precision, sign conventions or accessibility.
- [ ] Add a development-only component gallery using existing mock data. Show examples of states and variants for visual verification.

Exit: Classic is the only active design; representative atom/form/card screenshots and build are equivalent.

### A2 — Molecules, shared collections and overlays

- [ ] Migrate repeated labels, controls, field errors, status indicators, progress indicators and action buttons to shared molecules.
- [ ] Reuse and extend DataTable to cover matching table/mobile layouts; extract filter, selection and pagination pieces from Transactions and ImportReview incrementally.
- [ ] Consolidate DrawerSection/DrawerRow into general detail sections/KeyValueRow; unify dialog frames while preserving their content sizes and interactions.
- [ ] Share menus, popovers and toast presentation. Keep Radix semantics and all mutation feedback.

Exit: reusable pieces are exercised by existing pages, with Classic visual and interaction parity.

### A3 — Templates and simpler CRUD features

- [ ] Create collection, detail, form and guest templates from actual matching existing markup. Begin with Payees, Tags and Categories (including existing tree representation).
- [ ] Extract their entity form logic and reuse create/edit field bodies; keep identity, validation, mutation and delete semantics.
- [ ] Migrate Accounts and payment methods. Use one shared payment-method presentation/form where behavior matches. Preserve liability signs, account types, inactive state, and nested payment-method relationship.
- [ ] Migrate authentication and Settings page shells with existing route guards and settings behavior.

Exit: each migrated route passes relevant existing tests and screenshot/interaction comparisons; existing links and routes work.

### A4 — Financial feature consolidation

- [ ] Transactions: share row, table, picker display, filters and details; retain selection, cursor pagination, inline edits and deletion, date/time, transfer destination and linked-entity behavior.
- [ ] Budgets: share recurrence fields, create/edit form, progress bar/ring, details body and transaction adapter. Keep recurrence scope and period calculations.
- [ ] Subscriptions: share create/edit form, status, recurrence and detail components.
- [ ] Piggy banks: share forms, progress indicator, details and contribution controls; preserve computed contributions and earmarks.
- [ ] Splits: share list card/status, detail body, share and settlement editing. Preserve forgiveness, linked transactions, share amounts and settlement behavior.
- [ ] Earmarks: extract list/detail/editor and allocation status; preserve existing cash/goal constraints and actions.
- [ ] Wrap existing PeriodPicker behind a shared date/period facade without changing its interaction or period outputs. Keep React DayPicker in this milestone.

Exit: financial workflows match baseline including page/drawer variants, mutation success/failure and confirmation behavior.

### A5 — Review, reports and remaining surfaces

- [ ] Apply CollectionPage/ReviewPage to Imports, ImportReview and Disputes. Extract comparison, bulk-action and record row/field compositions. Preserve failed import requeue, transfer suggestions and duplicate resolution.
- [ ] Apply shared widgets and chart containers to Reports and ReportDashboard. Retain existing SQL editor, schema reference, widget configuration, drag layout and persistence.
- [ ] Migrate RecentlyDeleted, LLM activity, export/import and remaining settings surfaces. Preserve recovery and data portability behavior.
- [ ] Extract the current dashboard composition into Classic layout plus reusable domain widgets. Extract Classic navigation and authenticated/guest presentation without remounting auth, query or period providers unnecessarily.
- [ ] Clean up migrated imports, legacy CSS classes only when unused, and redundant render/form implementations. Confirm no orphaned styles, tests or routes.

Exit: all route families use the shared architecture where suitable. Classic rendering and supported interactions are unchanged.

### A6 — Classic approval gate

- [ ] Build and run the full available frontend test suite, lint and Playwright flows. Verify zero new failures relative to A0 and investigate any changed results, including pre-existing failures in touched areas.
- [ ] Compare A0 screenshots at the same viewport, data and interaction state. Resolve unintended differences; user approval is required for intentional visual differences.
- [ ] Verify desktop and mobile navigation, authentication/idle logout, periodic filtering, CRUD, drawer/page parity, form validation, error/empty/loading states, confirmations, toast feedback and report/import workflows.
- [ ] Test financial edge cases: income, expense, transfer, opening balance, liabilities, earmarked cash, split own/forgiven shares, recurrence boundaries, deleted/restored entities, timezone boundaries and currency formatting.
- [ ] Complete milestone notes and review the Classic-only changes. Stop at this gate for user validation before beginning Whimsy implementation.

### A7 — Design separation and hot-swap readiness

Additional Classic-only phase requested before Milestone B.

- Keep API reads, mutations, financial calculations, validation, routing state and form drafts under feature controllers. Route pages are stable owners and delegate rendering to Classic views using typed models.
- Keep application providers, routed content, native field instances, Radix overlay behavior and toast state mounted across design changes. Scope Classic tokens, compatibility styles and decorative layers to the active root design attribute.
- Expose a typed optional renderer map for structurally distinct pages, features, charts and UI controls. The default Classic renderers remain available so a new design can override individual compositions incrementally. Design-owned style contracts cover common native controls, form labels, shell, dialog/drawer frames, and notifications.
- Keep full-page and inline form/editor models in route controllers where a page renderer can be replaced. Mount entity drawers as stable route siblings, separate from the replaceable page view. A nested controller owns its own state; a structurally different parent renderer must retain the controller owner or hoist its draft into the parent model before replacing that subtree.
- Keep local rendering state with the presentation when appropriate, such as chart animation, expanded schema rows and calendar browsing. Date-period selection and financial semantics remain in shared logic.
- Enforce the boundary with ESLint: design views accept types and controller data/actions, and controllers cannot import presentation implementations. Test-only renderers exercise changes in both directions, including draft, active overlay, query and notification state.
- Run the complete Classic validation suite before moving to Milestone B.

The production default remains Classic. Registering a real alternative design, persisting the selection, and implementing the redesigned period picker remain part of Milestone B. User and isolated real-API approval are still required at the gate.

## 5. Milestone B — Introduce Whimsy v1

### B0 — Design contracts and foundations

- [ ] Extend the design registration to support Whimsy v1, with independent color scheme selection and a Classic fallback. Define minimal renderer slots only for structurally different components.
- [ ] Translate the reference's ground/ink and six candy hue roles into semantic and feature tokens; implement Night Candy, Ultraviolet, Deep Sea, Espresso and Bubblegum from `ds-themes.css`.
- [ ] Integrate local/approved font assets for Unbounded and Outfit, with appropriate fallbacks; scope shape, shadow/glow, motion and decorative effects within Whimsy.
- [ ] Add Settings / Appearance design and color scheme controls. Persist validated preference locally and apply it to the root before first render when practical; unknown/unavailable selection falls back to Classic. Avoid full route reload and preserve query cache, authentication, selected period and shared form state during a switch. CSS scope must also cover portal content.

Exit: both styles appear in the component gallery, selection persists and Classic is still visually unchanged.

### B1 — Whimsy atoms and shared components

Use the design export sections as specifications for button hierarchy and size, chip semantics, amount entry, selection controls, meters, banners, toasts, skeletons, row densities, card radius variation and overlay treatment.

- [ ] Implement appearance using token values and scoped styles wherever structure is shared.
- [ ] Introduce typed Whimsy renderer variants only where markup needs to differ (organic tiles, angled cards, grouped activity rows, wallet-style presentation). Reuse feature data/commands.
- [ ] Use existing layout and visualization engines with Whimsy shapes, chart colors, plot styling, tooltips and responsive rules. Preserve the data values and existing report capabilities.
- [ ] Verify contrast, focus visibility, reduced motion, keyboard interaction, touch targets, clipping and text overflow in all five color schemes.

### B2 — Agreed period picker and date entry

The shared period picker uses Radix for the outer dropdown/popover and Ark UI DatePicker for accessible calendar navigation, manual date entry and controlled range behavior. Use `@ark-ui/react/date-picker` and its supported date type conversions. Check the installed version's API, React 19 compatibility, and bundle impact before removing React DayPicker; remove it only when all remaining consumers migrate. Reference: [Ark UI DatePicker](https://ark-ui.com/docs/components/date-picker) and [standalone range picker](https://ark-ui.com/examples/standalone-date-picker).

The first-level custom dropdown must retain these five modes in order: Week, Month, Quarter, Year, Custom. The selected mode swaps the lower content. Remember the last selected mode and period when reopened; navigating within a view does not change the applied period until selection. Keep mode and committed range separately so rolling presets can remain in the Month view even though they use a date-range value internally.

| Mode | Visible selection content | Committed selection |
| --- | --- | --- |
| Week | Calendar, week navigation, Monday–Sunday hover/selected week | Entire local week on selecting a day |
| Month | Year navigation, Jan–Dec grid; Last 7 days, Last 30 days, This month, Last month only in this mode | Whole selected calendar month or selected rolling range |
| Quarter | Year navigation and four Q1–Q4 tiles labeled with month ranges; no Month presets | Whole quarter in the displayed year (Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec) |
| Year | Navigable decade/year grid | Entire calendar year |
| Custom | Editable From and To inputs, range calendar, Apply | Valid inclusive date range; cancel retains previous selection |

Month presets are anchored to local today: last 7/30 days include today, This month/Last month use calendar month boundaries. A quarter tile computes the first and last dates for the displayed year, independently of today's year. Prefer Ark's native day, month and year views where the interaction matches the agreed layout; use shared button/grid composition for quarter selection and other custom period semantics. The custom range inputs and visual selection stay synchronized in both directions. Invalid/incomplete or reversed dates show validation and prevent Apply. Standalone date fields use the same manual-entry/calendar primitives.

Use the existing period context and helpers as the authoritative reporting contract. Preserve distinctions between inclusive and exclusive endpoint timestamps, historical as-of balances, local calendar dates and UTC instants in API calls. For rolling presets, extend/adapt the existing representation without leaking arbitrary date-library objects to API hooks. Do not reimplement financial reporting windows in a UI renderer.

Acceptance: selecting Q2 2025 selects Apr 1–Jun 30 2025 even when the current date is in 2026; moving to another year changes the available quarter ranges; only Month exposes the four presets; each mode is preserved on reopen; typed and clicked ranges match; same applied dates produce the same reporting queries across designs. Test year/month transitions, leap day, partial/invalid input, keyboard and mobile layouts, and Asia/Kolkata/local timezone boundaries.

### B3 — Whimsy shell, dashboard and composition

- [ ] Implement reference floating dock, top bar, hero, card grids, activity grouping and rails. Preserve access to every existing route on desktop and mobile, even if a reference prototype omits it.
- [ ] Assemble the Whimsy dashboard using shared balance, account, cash flow, budget, goals, subscription and transaction components. Map prototype data to real available API data. Streaks, investments or other reference concepts require actual existing feature support before appearing in production.
- [ ] Implement Whimsy collection/detail/form compositions using shared templates and optional renderer slots. Use `ds-accounts`, `ds-entries`, `ds-groups`, `ds-overlays` and `ds-screens` as guides for layout and component anatomy. Maintain feature coverage across designs.
- [ ] Keep accessible labels and finance semantics clear while adopting the reference's typography and voice where applicable.

### B4 — Final quality gate

- [ ] Verify all route families under both designs and Whimsy's five schemes, including empty/loading/error states, mobile layouts, keyboard interaction and reduced motion.
- [ ] Switch designs on dashboard, collections, details, report editor, and during in-progress form entry; verify route, selected period, query cache and uncommitted values remain consistent. Test persistence after hard refresh and fallback for invalid preferences.
- [ ] Run frontend build, lint, tests and relevant Playwright scenarios; compare Classic screenshots to A0 and Whimsy screenshots to the design reference. Validate financial and date-period behavior against the same data.
- [ ] Document remaining visual/behavior exceptions with evidence, and obtain user validation of Whimsy before considering the overhaul complete.

## 6. Working rules and definition of done

- Keep API contracts, DB schema, financial calculations, router URLs, soft deletion and reporting semantics intact unless a separate feature explicitly requires a change. One shared controller handles each action across different presentations.
- Components have typed, semantic props; use slots to compose. Feature state stays above switchable visual renderers and API calls stay outside generic UI. Reuse current components where possible.
- Use scoped design tokens rather than hardcoded design colors in feature logic. Avoid global theme CSS leaking into other designs. Keep dynamic financial colors semantic and theme-aware.
- Maintain the existing destructive confirmation and success/failure toast rules, accessible names, keyboard behavior and responsive interactions.
- Each phase has a reviewable commit, relevant checks, and milestone documentation. Build validation and fixes precede marking a phase complete. Additional implementation PRs start from the merged planning document and use the configured Induja's Codex Bot account.
- Milestone A is complete only when Classic is validated by the user. Whimsy work begins after that approval. Milestone B is complete when both designs offer equivalent existing financial functionality, the selected design persists, and the revised date picker operates consistently.
