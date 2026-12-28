import type { DashboardSubscriptionStatusBadgeProps } from '../components/dashboard/SubscriptionStatusBadge'
import type { SideNavModel } from '../features/navigation/useSideNavController'

import type { RecentTransactionsProps } from '../features/dashboard/DashboardWidgets'
import type { BudgetSummaryListProps } from '../features/dashboard/DashboardWidgets'
import type { SavingsGoalListProps } from '../features/dashboard/DashboardWidgets'
import type { PendingSplitsProps } from '../features/dashboard/DashboardWidgets'
import type { AccountBalancesProps } from '../features/dashboard/DashboardWidgets'
import type { StatCardProps } from '../features/dashboard/SummaryCards'
import type { BalanceCardProps } from '../features/dashboard/SummaryCards'

import type { ImportReviewActionsProps } from '../features/imports/ImportReviewActions'
import type { ImportTransactionComparisonProps } from '../features/imports/ImportTransactionComparison'
import type { WidgetCardProps } from '../features/reports/ReportWidget'
import type { DashboardCardProps } from '../features/reports/DashboardCard'
import type { ItemRowProps } from '../features/recovery/DeletedItemRow'

import type { BudgetProgressCardProps } from '../components/dashboard/BudgetProgressCard'
import type { PiggyBankProgressRingProps } from '../components/dashboard/PiggyBankProgressRing'

import type { QueryEditorProps } from '../components/reports/QueryEditor'
import type { StarterQueryLibraryProps } from '../components/reports/StarterQueryLibrary'

import type { CategoryBreakdownChartModel } from '../features/dashboard/categoryBreakdownChartModel'
import type { WidgetRendererModel } from '../features/reports/widgetRendererModel'
import type { CashFlowChartModel } from '../features/dashboard/cashFlowChartModel'

import type { MatchedTransactionModel } from '../features/imports/useMatchedTransactionController'

import type { RecordRowModel } from '../features/imports/useRecordRowController'

import type { DisputeResolveModalModel } from '../features/disputes/useDisputeResolveModalController'
import type { DuplicateResolveModalModel } from '../features/imports/useDuplicateResolveModalController'

import type { SchemaReferencePanelModel } from '../features/reports/useSchemaReferencePanelController'
import type { MobileNavModel } from '../features/navigation/useMobileNavController'
import type { ProfileMenuModel } from '../features/navigation/useProfileMenuController'
import type { TopNavModel } from '../features/navigation/useTopNavController'

import type { AcceptInvitePageModel } from '../features/auth/useAcceptInvitePageController'

import type { DisputesPageModel } from '../features/disputes/useDisputesPageController'

import type { ImportReviewPageModel } from '../features/imports/useImportReviewPageController'
import type { ImportsPageModel } from '../features/imports/useImportsPageController'
import type { ImportUploadPageModel } from '../features/imports/useImportUploadPageController'
import type { LoginPageModel } from '../features/auth/useLoginPageController'

import type { RecentlyDeletedPageModel } from '../features/recovery/useRecentlyDeletedPageController'
import type { ReportDashboardPageModel } from '../features/reports/useReportDashboardPageController'
import type { ReportsPageModel } from '../features/reports/useReportsPageController'
import type { SettingsPageModel } from '../features/settings/useSettingsPageController'
import type { SettingsDataExportPageModel } from '../features/settings/useSettingsDataExportPageController'
import type { SettingsDataImportPageModel } from '../features/settings/useSettingsDataImportPageController'
import type { SettingsLLMActivityPageModel } from '../features/settings/useSettingsLLMActivityPageController'
import type { SetupPageModel } from '../features/auth/useSetupPageController'

import type { ComponentType } from 'react'

import type { SettingsFormModel } from '../features/settings/useSettingsFormController'

import type { WidgetEditorModel } from '../features/reports/useWidgetEditorController'

export interface RendererModels {
  DashboardSubscriptionStatusBadge: DashboardSubscriptionStatusBadgeProps
  SideNav: SideNavModel
  RecentTransactions: RecentTransactionsProps
  BudgetSummaryList: BudgetSummaryListProps
  SavingsGoalList: SavingsGoalListProps
  PendingSplits: PendingSplitsProps
  AccountBalances: AccountBalancesProps
  StatCard: StatCardProps
  BalanceCard: BalanceCardProps
  ImportReviewActions: ImportReviewActionsProps
  ImportTransactionComparison: ImportTransactionComparisonProps
  WidgetCard: WidgetCardProps
  DashboardCard: DashboardCardProps
  ItemRow: ItemRowProps
  BudgetProgressCard: BudgetProgressCardProps
  PiggyBankProgressRing: PiggyBankProgressRingProps
  QueryEditor: QueryEditorProps
  StarterQueryLibrary: StarterQueryLibraryProps
  CategoryBreakdownChart: CategoryBreakdownChartModel
  WidgetRenderer: WidgetRendererModel
  CashFlowChart: CashFlowChartModel
  MatchedTransaction: MatchedTransactionModel
  RecordRow: RecordRowModel
  DisputeResolveModal: DisputeResolveModalModel
  DuplicateResolveModal: DuplicateResolveModalModel
  SchemaReferencePanel: SchemaReferencePanelModel
  MobileNav: MobileNavModel
  ProfileMenu: ProfileMenuModel
  TopNav: TopNavModel
  AcceptInvitePage: AcceptInvitePageModel
  DisputesPage: DisputesPageModel
  ImportReviewPage: ImportReviewPageModel
  ImportsPage: ImportsPageModel
  ImportUploadPage: ImportUploadPageModel
  LoginPage: LoginPageModel
  RecentlyDeletedPage: RecentlyDeletedPageModel
  ReportDashboardPage: ReportDashboardPageModel
  ReportsPage: ReportsPageModel
  SettingsPage: SettingsPageModel
  SettingsDataExportPage: SettingsDataExportPageModel
  SettingsDataImportPage: SettingsDataImportPageModel
  SettingsLLMActivityPage: SettingsLLMActivityPageModel
  SetupPage: SetupPageModel
  SettingsForm: SettingsFormModel
  WidgetEditor: WidgetEditorModel
}

export type RendererMap = {
  [K in keyof RendererModels]: ComponentType<RendererModels[K]>
} & {
}
