# CSS-first component architecture

This plan supersedes the broad renderer-map approach for ordinary components. Classic stays the visual and functional baseline. Whimsy starts once the Classic refactor is approved.

## Folder structure

```text
frontend/src/
  ui/                              # Generic, domain-independent presentation
    atoms/
      Button.tsx
      IconButton.tsx
      Input.tsx
      Select.tsx
      Textarea.tsx
      Badge.tsx
      ProgressBar.tsx
      ProgressRing.tsx
      PasswordInput.tsx
      Money.tsx
      Skeleton.tsx
      ...
    molecules/
      FormField.tsx
      ActionGroup.tsx
      KeyValueRow.tsx
      DetailSection.tsx
      EmptyState.tsx
      ...
    components/
      Card.tsx
      collections/
        ResponsiveTable.tsx
        DataTable.tsx
        Pagination.tsx
        MultiSelect.tsx
      overlays/
        DialogFrame.tsx
        Drawer.tsx
        ConfirmDialog.tsx
        EntityModal.tsx
        InfoDialog.tsx
        ReviewDialog.tsx
      selection/
        PeriodPicker.tsx
        Autocomplete.tsx
        MultiAutocomplete.tsx
        usePeriodPickerController.ts
        ...
    templates/
      CollectionPage.tsx
      CollectionHeader.tsx
      DetailPage.tsx
      FormPage.tsx
      SettingsPage.tsx
      ReviewPage.tsx
  components/                      # Domain-specific composition
    transactions/
      TransactionTable.tsx
      TransactionRow.tsx
      TransactionToolbar.tsx
      TransactionSummary.tsx
      TransactionDescription.tsx
      TransactionActions.tsx
      TransactionFilters.tsx
      TransactionPicker.tsx
      TransactionPickerRow.tsx
    drawers/
      TransactionDrawer.tsx
      AccountDrawer.tsx
      BudgetDrawer.tsx
      SplitDrawer.tsx
      ...
    accounts/
      AccountRow.tsx
      PaymentMethodsPanel.tsx
    budgets/
      BudgetCard.tsx
      BudgetFields.tsx
    categories/
      CategoryCard.tsx
    piggy-banks/
      PiggyBankCard.tsx
    subscriptions/
      SubscriptionRow.tsx
    tags/
      TagItem.tsx
    imports/
      ImportBatchCard.tsx
      RecordRow.tsx
      ImportReviewActions.tsx
    settings/
      LLMActivityRow.tsx
    forms/
      TransactionForm.tsx
      PiggyBankForm.tsx
      SubscriptionForm.tsx
      SplitForm.tsx
    dashboard/
      SummaryCards.tsx
      DashboardWidgets.tsx
    reports/
      WidgetEditor.tsx
      WidgetRenderer.tsx
    nav/
      SideNav.tsx
      MobileNav.tsx
      TopNav.tsx
    layout/
      ApplicationShell.tsx
    ...                             # Other canonical domain compositions
  features/                        # Queries, derived data, validation, mutations
    transactions/
      filterState.ts
      useTransactionsPageController.ts
      useTransactionDrawerController.ts
      useTransactionFormController.ts
      ...
    accounts/
    budgets/
    splits/
    ...
  pages/                           # Route orchestration and composition
    Transactions.tsx
    ...
  designs/
    provider.tsx                   # Sets root data-design
    context.ts
    types.ts
    classic/
      styles/
        tokens.css
        base.css
        components.css
        shared.css
        financial.css
        application.css
      layouts/
        ClassicDashboard.tsx      # Structural dashboard composition
        ClassicLayout.tsx         # Decorative backdrop
    whimsy/                        # Future theme after approval
      styles/
        tokens.css
        base.css
        components.css
      layouts/
  styles/                          # Shared reset and animations
```

The tree records the completed Classic CSS-first architecture. The feature directories contain TypeScript controllers and domain models; ordinary JSX lives in the UI, domain component and route directories. The Whimsy directory in the plan is reserved for the subsequent design phase.

## Dependency direction

Pages compose domain components. Domain components compose generic UI and accept state, models and callbacks from feature controllers. Controllers import API and domain helpers. Generic components depend only on presentation primitives and generic interaction behavior. They do not import API modules, feature controllers or theme definitions.

Each common element has a stable semantic CSS class, such as `button`, `card`, `drawer-body` or `transaction-row`. Variant properties carry semantic attributes, such as `data-tone="negative"` or `data-size="row"`. The theme supplies declarations using its root scope. For example:

```css
:root[data-design="classic"] .card {
  border-radius: var(--kk-radius-xl);
}
```

Whimsy will supply its own styling for the same class. CSS media queries arrange the shared transaction row differently on mobile. The button, row, drawer and state remain mounted when the theme changes. Radix portals inherit the theme because the scope is on the document root. The generic drawer shell accepts a title, action and children; a budget or transaction drawer composes its own domain content inside it.

Use a structural theme variant only when a genuinely different composition is needed, as may be the case for the dashboard. Keep variant-specific presentation independent of shared data and actions. The ordinary renderer registry has been removed. The design registration exposes only dashboard layout, dashboard loading/error states and decorative backdrop. Navigation, financial views, reports, forms and overlays compose the same components across themes. Theme switching is tested with alternative root CSS rules, without introducing a second production theme.

## Migration order

1. Shared semantic native controls, form labels, dialog/drawer shell, application shell and notifications. Remove the JavaScript style map.
2. Transaction collection and drawer. Render one row per transaction, compose actions, descriptions, filters and table primitives, and keep controllers independent. Validate desktop/mobile, sorting, selection, date filters, edit/delete and linked split behavior.
3. Complete shared generic widgets, selectors and templates. Move ordinary Classic renderer markup to canonical UI modules and replace utility chains with theme CSS. Consolidate forwarding modules.
4. Migrate other functional drawers and forms, then their collections/details. Reuse detail rows, cards, actions and form components across domains.
5. Migrate report/review/settings/import compositions and evaluate dashboard-only structural variants. Remove unnecessary renderer slots, audit remaining styling and import boundaries, then repeat Classic validation.
6. After owner approval, implement Whimsy styles on a new branch using these same component contracts.

Steps 1–5 are complete in the Classic refactor branch. Classic remains the production design until the owner reviews and merges PR #9. The next phase is Whimsy integration based on the merged Classic branch.

## Classic validation

- Production build and application component dependency boundaries pass. The full suite retains 476 passes and the same 60 pre-existing failures. Lint has 60 errors and four warnings, all outside the added architecture boundary rules.
- Financial, transaction, report/editor and import confirmation workflows pass in the mock browser preview. The selected and confirmed import states were compared in an isolated prior-commit preview, including successful confirmation responses.
- The final 64-state screenshot comparison against the earlier Classic baseline has 57 exact matches above intensity threshold 8. Six remaining comparisons differ by at most 0.199%; a transient import confirmation screenshot differed by 2.557%, while the four stable pre/post-confirmation comparisons are exact. The original populated transaction comparisons remain within 0.002%.
- Existing mobile checks retain four passes and the original login target-size test failure (36px versus 44px required, confirmed against the guest preview). Real deployment and broad edge-case testing remain owner-preview validation steps.
