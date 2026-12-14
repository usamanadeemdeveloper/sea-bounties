'use client';

import Link from 'next/link';
import { Anchor, Menu, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/features/cart/hooks/useCart';
import { useLocale } from '@/lib/i18n/LocaleContext';
import type { Locale } from '@/lib/i18n/translations';
import { Button } from '@/components/ui/Button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'roman', label: 'Roman' },
  { value: 'ur', label: 'اردو' },
];

export function Navbar() {
  const { itemCount, openDrawer } = useCart();
  const { locale, isRtl, t, setLocale } = useLocale();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/#todays-catch', label: t.nav.todaysCatch },
    { href: '/#how-it-works', label: t.nav.boatToDoor },
    { href: '/#delivery-zones', label: t.nav.karachiZones },
    { href: '/my-orders', label: t.nav.myOrders },
    { href: '/admin', label: t.nav.harborAdmin },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="md:hidden"
                  aria-label={t.nav.openMenu}
                >
                  <Menu className="h-5 w-5 text-ocean-950" />
                  <span className="sr-only">{t.nav.openMenu}</span>
                </Button>
              }
            />
            <SheetContent
              side={isRtl ? 'right' : 'left'}
              className="w-72 border-sand-200 bg-sand-50 p-5"
            >
              <SheetHeader className="border-b border-sand-200 pb-4 text-start">
                <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ocean-950">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ocean-900 text-white">
                    <Anchor className="h-4 w-4" />
                  </span>
                  {t.brandName}
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-5 flex flex-col gap-1.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ocean-950 transition-colors hover:bg-white hover:text-ocean-600"
                  >
                    {link.label}
                  </Link>
                ))}
                <ToggleGroup
                  value={[locale]}
                  onValueChange={(values) => {
                    const next = values[0] as Locale | undefined;
                    if (next) {
                      setLocale(next);
                      setMobileMenuOpen(false);
                    }
                  }}
                  spacing={1}
                  className="mt-3 grid w-full grid-cols-3 rounded-xl border border-sand-200 bg-white p-1"
                >
                  {LOCALE_OPTIONS.map((opt) => (
                    <ToggleGroupItem
                      key={opt.value}
                      value={opt.value}
                      className="h-8 cursor-pointer rounded-lg px-2 text-xs font-bold text-ocean-900 hover:bg-sand-50 aria-pressed:bg-ocean-900 aria-pressed:text-white aria-pressed:shadow-sm aria-pressed:hover:bg-ocean-900"
                    >
                      {opt.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ocean-900 text-white shadow-sm">
              <Anchor className="h-5 w-5" />
            </span>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-ocean-950">
                {t.brandName}
              </span>
              <span className="block text-[11px] font-medium text-ocean-600">
                {t.brandTagline}
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-ocean-900 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-ocean-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ToggleGroup
            value={[locale]}
            onValueChange={(values) => {
              const next = values[0] as Locale | undefined;
              if (next) setLocale(next);
            }}
            aria-label="Language"
            spacing={0.5}
            className="hidden rounded-xl border border-sand-200 bg-sand-50 p-0.5 sm:inline-flex"
          >
            {LOCALE_OPTIONS.map((opt) => (
              <ToggleGroupItem
                key={opt.value}
                value={opt.value}
                className="h-7 cursor-pointer rounded-lg px-2.5 text-xs font-bold text-ocean-900/75 hover:bg-sand-100 hover:text-ocean-950 aria-pressed:bg-ocean-900 aria-pressed:text-white aria-pressed:shadow-sm aria-pressed:hover:bg-ocean-900"
              >
                {opt.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={openDrawer}
            className="h-9 rounded-xl px-3.5"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{t.nav.basket}</span>
            {itemCount > 0 && (
              <span className="rounded-full bg-coral-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
