import type { DashboardSubscriptionStatusBadgeProps } from '../components/dashboard/SubscriptionStatusBadge'
import type { SideNavModel } from '../features/navigation/useSideNavController'
import type { PaymentMethodsListModel } from '../features/accounts/usePaymentMethodsListController'
import type { BudgetCoreFieldsProps } from '../features/budgets/BudgetFields'
import type { BudgetDateFieldsProps } from '../features/budgets/BudgetFields'
import type { BudgetScheduleFieldsProps } from '../features/budgets/BudgetRecurrenceFields'
import type { BudgetRecurrenceSelectProps } from '../features/budgets/BudgetRecurrenceFields'
import type { BudgetTransactionListProps } from '../features/budgets/BudgetTransactionList'
import type { RecentTransactionsProps } from '../features/dashboard/DashboardWidgets'
import type { BudgetSummaryListProps } from '../features/dashboard/DashboardWidgets'
import type { SavingsGoalListProps } from '../features/dashboard/DashboardWidgets'
import type { PendingSplitsProps } from '../features/dashboard/DashboardWidgets'
import type { AccountBalancesProps } from '../features/dashboard/DashboardWidgets'
import type { StatCardProps } from '../features/dashboard/SummaryCards'
import type { BalanceCardProps } from '../features/dashboard/SummaryCards'
import type { PayeeFieldsProps } from '../features/payees/PayeeFields'
import type { CategoryFieldsProps } from '../features/categories/CategoryFields'
import type { EarmarkCardProps } from '../features/earmarks/EarmarkCard'
import type { ImportReviewActionsProps } from '../features/imports/ImportReviewActions'
import type { ImportTransactionComparisonProps } from '../features/imports/ImportTransactionComparison'
import type { WidgetCardProps } from '../features/reports/ReportWidget'
import type { DashboardCardProps } from '../features/reports/DashboardCard'
import type { ItemRowProps } from '../features/recovery/DeletedItemRow'
import type { ContributionListProps } from '../features/piggy-banks/ContributionList'
import type { TransactionActionsProps } from '../features/transactions/TransactionActions'
import type { TransactionDescriptionProps } from '../features/transactions/TransactionDescription'
import type { TransactionFiltersProps } from '../features/transactions/TransactionFilters'
import type { TransactionRowProps } from '../features/transactions/TransactionRow'
import type { SplitCardProps } from '../features/splits/SplitCard'
import type { SubscriptionStatusBadgeProps } from '../features/subscriptions/SubscriptionStatusBadge'
import type { TagFieldsProps } from '../features/tags/TagFields'
import type { BudgetProgressCardProps } from '../components/dashboard/BudgetProgressCard'
import type { PiggyBankProgressRingProps } from '../components/dashboard/PiggyBankProgressRing'
import type { PayeeDrawerProps } from '../components/drawers/PayeeDrawer'
import type { QueryEditorProps } from '../components/reports/QueryEditor'
import type { StarterQueryLibraryProps } from '../components/reports/StarterQueryLibrary'
import type { ConfirmDialogProps } from '../components/ConfirmDialog'
import type { InfoDialogProps } from '../components/InfoDialog'
import type { EntityModalProps } from '../components/EntityModal'
import type { CategoryBreakdownChartModel } from '../features/dashboard/categoryBreakdownChartModel'
import type { WidgetRendererModel } from '../features/reports/widgetRendererModel'
import type { CashFlowChartModel } from '../features/dashboard/cashFlowChartModel'
import type { ProgressRingProps } from '../ui/atoms/ProgressRing'
import type { ProgressBarProps } from '../ui/atoms/ProgressBar'
import type { SkeletonProps } from '../ui/atoms/Skeleton'
import type { EmptyStateProps } from '../ui/molecules/EmptyState'
import type { DetailSectionProps } from '../ui/molecules/DetailSection'
import type { KeyValueRowProps } from '../ui/molecules/KeyValueRow'
import type { PaginationProps } from '../ui/components/collections/Pagination'
import type { ReviewDialogProps } from '../ui/components/overlays/ReviewDialog'
import type { CollectionHeaderProps } from '../ui/templates/CollectionHeader'
import type { GuestLayoutProps } from '../ui/templates/GuestLayout'
import type { WidgetPanelProps } from '../ui/components/WidgetPanel'
import type { DataTableProps } from '../ui/components/collections/DataTable'
import type { SegmentedControlProps } from '../ui/molecules/SegmentedControl'
import type { AutocompleteModel } from '../ui/components/selection/useAutocompleteController'
import type { MultiAutocompleteModel } from '../ui/components/selection/useMultiAutocompleteController'
import type { MultiSelectModel } from '../ui/components/collections/useMultiSelectController'
import type { PasswordInputModel } from '../ui/atoms/usePasswordInputController'
import type { EditShareFormModel } from '../features/splits/useEditShareFormController'
import type { MatchedTransactionModel } from '../features/imports/useMatchedTransactionController'
import type { AccountDrawerModel } from '../features/accounts/useAccountDrawerController'
import type { BudgetDrawerModel } from '../features/budgets/useBudgetDrawerController'
import type { PiggyBankDrawerModel } from '../features/piggy-banks/usePiggyBankDrawerController'
import type { SplitDrawerModel } from '../features/splits/useSplitDrawerController'
import type { TransactionDrawerModel } from '../features/transactions/useTransactionDrawerController'
import type { SplitFormModel } from '../features/splits/useSplitFormController'
import type { PaymentMethodsPanelModel } from '../features/accounts/usePaymentMethodsPanelController'
import type { EarmarkDrawerModel } from '../features/earmarks/useEarmarkDrawerController'
import type { RecordRowModel } from '../features/imports/useRecordRowController'
import type { DrawerShareRowModel } from '../features/splits/useDrawerShareRowController'
import type { SettlementItemModel } from '../features/splits/useSettlementItemController'
import type { TransactionPickerModel } from '../features/transactions/useTransactionPickerController'
import type { DisputeResolveModalModel } from '../features/disputes/useDisputeResolveModalController'
import type { DuplicateResolveModalModel } from '../features/imports/useDuplicateResolveModalController'
import type { DetailShareRowModel } from '../features/splits/useDetailShareRowController'
import type { SchemaReferencePanelModel } from '../features/reports/useSchemaReferencePanelController'
import type { MobileNavModel } from '../features/navigation/useMobileNavController'
import type { ProfileMenuModel } from '../features/navigation/useProfileMenuController'
import type { TopNavModel } from '../features/navigation/useTopNavController'
import type { PeriodPickerModel } from '../features/period/usePeriodPickerController'
import type { AcceptInvitePageModel } from '../features/auth/useAcceptInvitePageController'
import type { AccountsPageModel } from '../features/accounts/useAccountsPageController'
import type { BudgetDetailPageModel } from '../features/budgets/useBudgetDetailPageController'
import type { BudgetFormPageModel } from '../features/budgets/useBudgetFormPageController'
import type { BudgetsPageModel } from '../features/budgets/useBudgetsPageController'
import type { CategoriesPageModel } from '../features/categories/useCategoriesPageController'
import type { DisputesPageModel } from '../features/disputes/useDisputesPageController'
import type { EarmarksPageModel } from '../features/earmarks/useEarmarksPageController'
import type { ImportReviewPageModel } from '../features/imports/useImportReviewPageController'
import type { ImportsPageModel } from '../features/imports/useImportsPageController'
import type { ImportUploadPageModel } from '../features/imports/useImportUploadPageController'
import type { LoginPageModel } from '../features/auth/useLoginPageController'
import type { PayeesPageModel } from '../features/payees/usePayeesPageController'
import type { PiggyBankDetailPageModel } from '../features/piggy-banks/usePiggyBankDetailPageController'
import type { PiggyBankFormPageModel } from '../features/piggy-banks/usePiggyBankFormPageController'
import type { PiggyBanksPageModel } from '../features/piggy-banks/usePiggyBanksPageController'
import type { RecentlyDeletedPageModel } from '../features/recovery/useRecentlyDeletedPageController'
import type { ReportDashboardPageModel } from '../features/reports/useReportDashboardPageController'
import type { ReportsPageModel } from '../features/reports/useReportsPageController'
import type { SettingsPageModel } from '../features/settings/useSettingsPageController'
import type { SettingsDataExportPageModel } from '../features/settings/useSettingsDataExportPageController'
import type { SettingsDataImportPageModel } from '../features/settings/useSettingsDataImportPageController'
import type { SettingsLLMActivityPageModel } from '../features/settings/useSettingsLLMActivityPageController'
import type { SetupPageModel } from '../features/auth/useSetupPageController'
import type { SplitDetailPageModel } from '../features/splits/useSplitDetailPageController'
import type { SplitsPageModel } from '../features/splits/useSplitsPageController'
import type { SplitsAllPageModel } from '../features/splits/useSplitsAllPageController'
import type { SubscriptionDetailPageModel } from '../features/subscriptions/useSubscriptionDetailPageController'
import type { SubscriptionFormPageModel } from '../features/subscriptions/useSubscriptionFormPageController'
import type { SubscriptionsPageModel } from '../features/subscriptions/useSubscriptionsPageController'
import type { TagsPageModel } from '../features/tags/useTagsPageController'
import type { TransactionFormPageModel } from '../features/transactions/useTransactionFormPageController'
import type { TransactionsPageModel } from '../features/transactions/useTransactionsPageController'
import type { ComponentType, ReactNode } from 'react'
import type { PiggyBankFormModel } from '../features/piggy-banks/usePiggyBankFormController'
import type { SubscriptionFormModel } from '../features/subscriptions/useSubscriptionFormController'
import type { AddContributionFormModel } from '../features/piggy-banks/useAddContributionFormController'
import type { SettingsFormModel } from '../features/settings/useSettingsFormController'
import type { TransactionFormModel } from '../features/transactions/useTransactionFormController'
import type { WidgetEditorModel } from '../features/reports/useWidgetEditorController'

export interface RendererModels {
  DashboardSubscriptionStatusBadge: DashboardSubscriptionStatusBadgeProps
  SideNav: SideNavModel
  PaymentMethodsList: PaymentMethodsListModel
  BudgetCoreFields: BudgetCoreFieldsProps
  BudgetDateFields: BudgetDateFieldsProps
  BudgetScheduleFields: BudgetScheduleFieldsProps
  BudgetRecurrenceSelect: BudgetRecurrenceSelectProps
  BudgetTransactionList: BudgetTransactionListProps
  RecentTransactions: RecentTransactionsProps
  BudgetSummaryList: BudgetSummaryListProps
  SavingsGoalList: SavingsGoalListProps
  PendingSplits: PendingSplitsProps
  AccountBalances: AccountBalancesProps
  StatCard: StatCardProps
  BalanceCard: BalanceCardProps
  PayeeFields: PayeeFieldsProps
  CategoryFields: CategoryFieldsProps
  EarmarkCard: EarmarkCardProps
  ImportReviewActions: ImportReviewActionsProps
  ImportTransactionComparison: ImportTransactionComparisonProps
  WidgetCard: WidgetCardProps
  DashboardCard: DashboardCardProps
  ItemRow: ItemRowProps
  ContributionList: ContributionListProps
  TransactionActions: TransactionActionsProps
  TransactionDescription: TransactionDescriptionProps
  TransactionFilters: TransactionFiltersProps
  TransactionRow: TransactionRowProps
  SplitCard: SplitCardProps
  SubscriptionStatusBadge: SubscriptionStatusBadgeProps
  TagFields: TagFieldsProps
  BudgetProgressCard: BudgetProgressCardProps
  PiggyBankProgressRing: PiggyBankProgressRingProps
  PayeeDrawer: PayeeDrawerProps
  QueryEditor: QueryEditorProps
  StarterQueryLibrary: StarterQueryLibraryProps
  ConfirmDialog: ConfirmDialogProps
  InfoDialog: InfoDialogProps
  EntityModal: EntityModalProps
  CategoryBreakdownChart: CategoryBreakdownChartModel
  WidgetRenderer: WidgetRendererModel
  CashFlowChart: CashFlowChartModel
  ProgressRing: ProgressRingProps
  ProgressBar: ProgressBarProps
  Skeleton: SkeletonProps
  EmptyState: EmptyStateProps
  DetailSection: DetailSectionProps
  KeyValueRow: KeyValueRowProps
  Pagination: PaginationProps
  ReviewDialog: ReviewDialogProps
  CollectionHeader: CollectionHeaderProps
  GuestLayout: GuestLayoutProps
  WidgetPanel: WidgetPanelProps
  Autocomplete: AutocompleteModel
  MultiAutocomplete: MultiAutocompleteModel
  MultiSelect: MultiSelectModel
  PasswordInput: PasswordInputModel
  EditShareForm: EditShareFormModel
  MatchedTransaction: MatchedTransactionModel
  AccountDrawer: AccountDrawerModel
  BudgetDrawer: BudgetDrawerModel
  PiggyBankDrawer: PiggyBankDrawerModel
  SplitDrawer: SplitDrawerModel
  TransactionDrawer: TransactionDrawerModel
  SplitForm: SplitFormModel
  PaymentMethodsPanel: PaymentMethodsPanelModel
  EarmarkDrawer: EarmarkDrawerModel
  RecordRow: RecordRowModel
  DrawerShareRow: DrawerShareRowModel
  SettlementItem: SettlementItemModel
  TransactionPicker: TransactionPickerModel
  DisputeResolveModal: DisputeResolveModalModel
  DuplicateResolveModal: DuplicateResolveModalModel
  DetailShareRow: DetailShareRowModel
  SchemaReferencePanel: SchemaReferencePanelModel
  MobileNav: MobileNavModel
  ProfileMenu: ProfileMenuModel
  TopNav: TopNavModel
  PeriodPicker: PeriodPickerModel
  AcceptInvitePage: AcceptInvitePageModel
  AccountsPage: AccountsPageModel
  BudgetDetailPage: BudgetDetailPageModel
  BudgetFormPage: BudgetFormPageModel
  BudgetsPage: BudgetsPageModel
  CategoriesPage: CategoriesPageModel
  DisputesPage: DisputesPageModel
  EarmarksPage: EarmarksPageModel
  ImportReviewPage: ImportReviewPageModel
  ImportsPage: ImportsPageModel
  ImportUploadPage: ImportUploadPageModel
  LoginPage: LoginPageModel
  PayeesPage: PayeesPageModel
  PiggyBankDetailPage: PiggyBankDetailPageModel
  PiggyBankFormPage: PiggyBankFormPageModel
  PiggyBanksPage: PiggyBanksPageModel
  RecentlyDeletedPage: RecentlyDeletedPageModel
  ReportDashboardPage: ReportDashboardPageModel
  ReportsPage: ReportsPageModel
  SettingsPage: SettingsPageModel
  SettingsDataExportPage: SettingsDataExportPageModel
  SettingsDataImportPage: SettingsDataImportPageModel
  SettingsLLMActivityPage: SettingsLLMActivityPageModel
  SetupPage: SetupPageModel
  SplitDetailPage: SplitDetailPageModel
  SplitsPage: SplitsPageModel
  SplitsAllPage: SplitsAllPageModel
  SubscriptionDetailPage: SubscriptionDetailPageModel
  SubscriptionFormPage: SubscriptionFormPageModel
  SubscriptionsPage: SubscriptionsPageModel
  TagsPage: TagsPageModel
  TransactionFormPage: TransactionFormPageModel
  TransactionsPage: TransactionsPageModel
  PiggyBankForm: PiggyBankFormModel
  SubscriptionForm: SubscriptionFormModel
  AddContributionForm: AddContributionFormModel
  SettingsForm: SettingsFormModel
  TransactionForm: TransactionFormModel
  WidgetEditor: WidgetEditorModel
}

export type RendererMap = {
  [K in keyof RendererModels]: ComponentType<RendererModels[K]>
} & {
  DataTable: <T>(props: DataTableProps<T>) => ReactNode
  SegmentedControl: <T extends string>(props: SegmentedControlProps<T>) => ReactNode
}
