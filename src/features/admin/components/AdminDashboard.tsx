'use client';

import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
  StoreSettings,
} from '@/features/catalog/types/catalog.types';
import type { AdminOrderSummary } from '@/features/orders/types/order.types';
import type { AdminSecurityOverview } from '../types/security.types';
import type { AdminTeamMember } from '../types/team.types';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import { AdminCopilotModals } from './AdminCopilotModals';
import { AdminDashboardHeader } from './AdminDashboardHeader';
import { AdminKpiStrip } from './AdminKpiStrip';
import { AdminMobileNavSelect, AdminSidebarNav } from './AdminSidebarNav';
import { BatchManager } from './BatchManager';
import { CategoryManager } from './CategoryManager';
import { CutManager } from './CutManager';
import { OrderManager } from './OrderManager';
import { PaymentMethodManager } from './PaymentMethodManager';
import { SecurityManager } from './SecurityManager';
import { SettingsManager } from './SettingsManager';
import { SpeciesManager } from './SpeciesManager';
import { TeamManager } from './TeamManager';
import { ZoneManager } from './ZoneManager';

interface AdminDashboardProps {
  batches: CatchBatchItem[];
  orders: AdminOrderSummary[];
  categories: CategoryInfo[];
  speciesList: SpeciesInfo[];
  cutOptions: CutOption[];
  zones: DeliveryZone[];
  slots: DeliverySlotOption[];
  paymentMethods: PaymentMethodOption[];
  teamMembers: AdminTeamMember[];
  security: AdminSecurityOverview;
  settings: StoreSettings;
  isDemoMode: boolean;
  adminEmail?: string;
  currentUserId?: string;
}

export function AdminDashboard({
  batches,
  orders,
  categories,
  speciesList,
  cutOptions,
  zones,
  slots,
  paymentMethods,
  teamMembers,
  security,
  settings,
  isDemoMode,
  adminEmail,
  currentUserId,
}: AdminDashboardProps) {
  const {
    activeTab,
    setActiveTab,
    copilotPrefill,
    closePrefill,
    handleOpenPrefilledModal,
    restockTargetBatch,
    activeBatchesCount,
    pendingOrdersCount,
    navGroups,
    selectItems,
  } = useAdminDashboard({
    batches,
    orders,
    speciesCount: speciesList.length,
    categoriesCount: categories.length,
    cutsCount: cutOptions.length,
    zonesCount: zones.length,
    paymentsCount: paymentMethods.length,
    activeBansCount: security.activeBansCount,
    activeTeamCount: teamMembers.filter((m) => m.isAdmin).length,
  });

  return (
    <div className="space-y-6">
      <AdminDashboardHeader
        isDemoMode={isDemoMode}
        adminEmail={adminEmail}
        settings={settings}
        onOpenPrefilledModal={handleOpenPrefilledModal}
      />

      <AdminKpiStrip
        activeBatchesCount={activeBatchesCount}
        totalOrdersCount={orders.length}
        pendingOrdersCount={pendingOrdersCount}
        isStoreOpen={settings.isStoreOpen}
      />

      <AdminMobileNavSelect
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectItems={selectItems}
      />

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <AdminSidebarNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          navGroups={navGroups}
        />

        <main className="min-w-0 flex-1">
          {activeTab === 'batches' && (
            <BatchManager batches={batches} speciesList={speciesList} />
          )}
          {activeTab === 'orders' && <OrderManager orders={orders} />}
          {activeTab === 'species' && (
            <SpeciesManager
              speciesList={speciesList}
              categories={categories}
              cutOptions={cutOptions}
            />
          )}
          {activeTab === 'categories' && (
            <CategoryManager categories={categories} />
          )}
          {activeTab === 'cuts' && <CutManager cutOptions={cutOptions} />}
          {activeTab === 'zones' && <ZoneManager zones={zones} />}
          {activeTab === 'payments' && (
            <PaymentMethodManager paymentMethods={paymentMethods} />
          )}
          {activeTab === 'security' && <SecurityManager security={security} />}
          {activeTab === 'team' && (
            <TeamManager members={teamMembers} currentUserId={currentUserId} />
          )}
          {activeTab === 'settings' && (
            <SettingsManager slots={slots} settings={settings} />
          )}
        </main>
      </div>

      <AdminCopilotModals
        copilotPrefill={copilotPrefill}
        onClose={closePrefill}
        categories={categories}
        cutOptions={cutOptions}
        speciesList={speciesList}
        restockTargetBatch={restockTargetBatch ?? null}
      />
    </div>
  );
}
