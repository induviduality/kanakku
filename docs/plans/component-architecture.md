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
        ...
      selection/
        PeriodPicker.tsx
        Autocomplete.tsx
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
    drawers/
      TransactionDrawer.tsx
      AccountDrawer.tsx
      BudgetDrawer.tsx
      SplitDrawer.tsx
      ...
    forms/
    dashboard/
    reports/
    nav/
    ...                             # Feature compositions consolidated here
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
      layouts/                     # Structural variants where needed
    whimsy/                        # Future theme after approval
      styles/
        tokens.css
        base.css
        components.css
      layouts/
  styles/                          # Shared reset and animations
```

The tree is a target and a record of the initial slice. Existing Classic renderer files and forwarding modules remain for the areas still being migrated.

## Dependency direction

Pages compose domain components. Domain components compose generic UI and accept state, models and callbacks from feature controllers. Controllers import API and domain helpers. Generic components depend only on presentation primitives and generic interaction behavior. They do not import API modules, feature controllers or theme definitions.

Each common element has a stable semantic CSS class, such as `button`, `card`, `drawer-body` or `transaction-row`. Variant properties carry semantic attributes, such as `data-tone="negative"` or `data-size="row"`. The theme supplies declarations using its root scope. For example:

```css
:root[data-design="classic"] .card {
  border-radius: var(--kk-radius-xl);
}
```

Whimsy will supply its own styling for the same class. CSS media queries arrange the shared transaction row differently on mobile. The button, row, drawer and state remain mounted when the theme changes. Radix portals inherit the theme because the scope is on the document root. The generic drawer shell accepts a title, action and children; a budget or transaction drawer composes its own domain content inside it.

Use a structural theme variant only when a genuinely different composition is needed, as may be the case for the dashboard. Keep variant-specific presentation independent of shared data and actions. Legacy renderer slots must be retired as each migrated area is verified.

## Migration order

1. Shared semantic native controls, form labels, dialog/drawer shell, application shell and notifications. Remove the JavaScript style map.
2. Transaction collection and drawer. Render one row per transaction, compose actions, descriptions, filters and table primitives, and keep controllers independent. Validate desktop/mobile, sorting, selection, date filters, edit/delete and linked split behavior.
3. Complete shared generic widgets, selectors and templates. Move ordinary Classic renderer markup to canonical UI modules and replace utility chains with theme CSS. Consolidate forwarding modules.
4. Migrate other functional drawers and forms, then their collections/details. Reuse detail rows, cards, actions and form components across domains.
5. Migrate report/review/settings/import compositions and evaluate dashboard-only structural variants. Remove unnecessary renderer slots, audit remaining styling and import boundaries, then repeat Classic validation.
6. After owner approval, implement Whimsy styles on a new branch using these same component contracts.

The initial implementation covers Steps 1 and the transaction list/detail portion of Step 2, plus several common molecules and collection primitives from Step 3. Transaction forms, the transaction picker and other domain renderers are subsequent migration work.
