import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAdminSession } from '@/lib/supabase/auth';
import { getStoreSettings } from '@/features/catalog/repositories/catalog.repository';
import {
  getAdminCatchBatches,
  getAdminCategories,
  getAdminDeliverySlots,
  getAdminDeliveryZones,
  getAdminPaymentMethods,
  getAllCutOptions,
  getAllSpecies,
} from '@/features/catalog/repositories/adminCatalog.repository';
import { getAdminTeamMembers } from '@/features/admin/repositories/adminUsers.repository';
import { getAdminSecurityOverview } from '@/features/admin/repositories/security.repository';
import { getRecentOrders } from '@/features/orders/repositories/order.repository';
import { AdminDashboard } from '@/features/admin/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Harbor Admin Console',
};

export default async function AdminPage() {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    redirect('/admin/login');
  }

  const [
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
  ] = await Promise.all([
    getAdminCatchBatches(),
    getRecentOrders(),
    getAdminCategories(),
    getAllSpecies(),
    getAllCutOptions(),
    getAdminDeliveryZones(),
    getAdminDeliverySlots(),
    getAdminPaymentMethods(),
    getAdminTeamMembers(),
    getAdminSecurityOverview(),
    getStoreSettings(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboard
        batches={batches}
        orders={orders}
        categories={categories}
        speciesList={speciesList}
        cutOptions={cutOptions}
        zones={zones}
        slots={slots}
        paymentMethods={paymentMethods}
        teamMembers={teamMembers}
        security={security}
        settings={settings}
        isDemoMode={auth.isDemoMode}
        adminEmail={auth.email}
        currentUserId={auth.userId}
      />
    </div>
  );
}
