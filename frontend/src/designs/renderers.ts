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
import type { ComponentType } from 'react'
import type { PiggyBankFormModel } from '../features/piggy-banks/usePiggyBankFormController'
import type { SubscriptionFormModel } from '../features/subscriptions/useSubscriptionFormController'
import type { AddContributionFormModel } from '../features/piggy-banks/useAddContributionFormController'
import type { SettingsFormModel } from '../features/settings/useSettingsFormController'
import type { TransactionFormModel } from '../features/transactions/useTransactionFormController'
import type { WidgetEditorModel } from '../features/reports/useWidgetEditorController'

export interface RendererModels {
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
}
