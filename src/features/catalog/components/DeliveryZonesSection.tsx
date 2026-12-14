'use client';

import { Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { DeliveryZone } from '../types/catalog.types';
import { formatPkrLocalized, localizeDeliveryZone } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { SearchForm } from '@/components/ui/search-form';

interface DeliveryZonesSectionProps {
  zones: DeliveryZone[];
  initialSearch?: string;
}

const ZONES_PER_PAGE = 6;

export function DeliveryZonesSection({
  zones,
  initialSearch = '',
}: DeliveryZonesSectionProps) {
  const { locale, isRtl, t } = useLocale();
  const router = useRouter();
  const urlSearchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [prevInitialSearch, setPrevInitialSearch] = useState(initialSearch);
  const [page, setPage] = useState(1);

  if (initialSearch !== prevInitialSearch) {
    setPrevInitialSearch(initialSearch);
    setSearch(initialSearch);
    setPage(1);
  }

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(1);
    const params = new URLSearchParams(urlSearchParams.toString());
    params.delete('zone');
    const qs = params.toString();
    router.replace(qs ? `/?${qs}#delivery-zones` : '/#delivery-zones', { scroll: false });
  };

  const filteredZones = useMemo(() => {
    const query = search.trim().toLowerCase();
    return zones
      .map((zone) => localizeDeliveryZone(zone, locale))
      .filter((zone, index) => {
        if (!query) return true;
        const raw = zones[index];
        return (
          zone.name.toLowerCase().includes(query) ||
          zone.estimatedWindow.toLowerCase().includes(query) ||
          Boolean(raw?.name.toLowerCase().includes(query))
        );
      });
  }, [zones, search, locale]);

  const totalPages = Math.max(1, Math.ceil(filteredZones.length / ZONES_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const visibleZones = useMemo(() => {
    const start = (safePage - 1) * ZONES_PER_PAGE;
    return filteredZones.slice(start, start + ZONES_PER_PAGE);
  }, [filteredZones, safePage]);

  return (
    <section id="delivery-zones" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-100 text-ocean-900">
            <Truck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-ocean-950 sm:text-2xl">
              {t.home.zonesTitle}
            </h2>
            <p className="text-xs text-ocean-900/70 sm:text-sm">{t.home.zonesSub}</p>
          </div>
        </div>

        <SearchForm
          value={search}
          action="/#delivery-zones"
          paramName="zone"
          hiddenParams={{
            catch: urlSearchParams.get('catch') ?? undefined,
            category: urlSearchParams.get('category') ?? undefined,
            sort: urlSearchParams.get('sort') ?? undefined,
          }}
          onSearch={handleSearchChange}
          onClear={handleClearSearch}
          placeholder={t.home.zoneSearchPlaceholder}
          clearLabel={t.catalog.clearFilters}
          className="w-full sm:w-72"
        />
      </div>

      {visibleZones.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-sand-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-ocean-900">{t.home.noMatchingZones}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearSearch}
            className="mt-3"
          >
            {t.catalog.clearFilters}
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleZones.map((zone) => (
            <Card
              key={zone.id}
              className="rounded-2xl border border-sand-200 bg-white shadow-sm"
            >
              <CardContent className="flex h-full flex-col justify-between p-4 sm:p-5">
                <div>
                  <p className="text-sm font-bold text-ocean-950">{zone.name}</p>
                  <p className="mt-1 text-xs font-medium text-ocean-600">
                    {zone.estimatedWindow}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-100 pt-3 text-xs">
                  <span className="font-semibold text-ocean-900">
                    {t.home.feeLabel}: {formatPkrLocalized(zone.feePkr, locale)}
                  </span>
                  {zone.freeAbovePkr && (
                    <Badge variant="ocean">
                      {t.home.freeAbovePrefix} {formatPkrLocalized(zone.freeAbovePkr, locale)}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <PaginationBar
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
        previousLabel={t.catalog.previous}
        nextLabel={t.catalog.next}
        pageLabel={t.catalog.pageLabel}
        ofLabel={t.catalog.ofLabel}
        isRtl={isRtl}
        className="mt-6"
      />
    </section>
  );
}
