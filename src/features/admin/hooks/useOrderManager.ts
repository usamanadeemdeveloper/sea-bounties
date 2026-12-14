'use client';

import { useCallback, useMemo, useState } from 'react';
import { ORDER_STATUS_OPTIONS } from '@/features/orders/lib/orderStatus';
import type { AdminOrderSummary, OrderStatus } from '@/features/orders/types/order.types';

export const ORDER_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  ...ORDER_STATUS_OPTIONS,
];

export const ORDER_SORT_OPTIONS = [
  { value: 'newest', label: 'Sort: Newest First' },
  { value: 'total_desc', label: 'Sort: Highest Total' },
  { value: 'total_asc', label: 'Sort: Lowest Total' },
];

export function useOrderManager(orders: AdminOrderSummary[]) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderSummary | null>(null);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!query) return true;
      return (
        o.orderCode.toLowerCase().includes(query) ||
        o.customerName.toLowerCase().includes(query) ||
        o.customerPhone.toLowerCase().includes(query) ||
        o.zoneName.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'total_desc':
          return b.totalPkr - a.totalPkr;
        case 'total_asc':
          return a.totalPkr - b.totalPkr;
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [orders, search, statusFilter, sortBy]);

  const handleStatusFilterChange = useCallback((value: string) => {
    setStatusFilter(value as 'all' | OrderStatus);
  }, []);

  const handleOrderDialogOpenChange = useCallback((open: boolean) => {
    if (!open) setSelectedOrder(null);
  }, []);

  return {
    search,
    setSearch,
    statusFilter,
    handleStatusFilterChange,
    sortBy,
    setSortBy,
    selectedOrder,
    setSelectedOrder,
    visibleOrders,
    handleOrderDialogOpenChange,
  };
}
