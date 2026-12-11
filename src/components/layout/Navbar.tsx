'use client';

import Link from 'next/link';
import { Anchor, Languages, Menu, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/features/cart/hooks/useCart';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function Navbar() {
  const { itemCount, openDrawer } = useCart();
  const { locale, isRtl, t, setLocale } = useLocale();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/#todays-catch', label: t.nav.todaysCatch },
    { href: '/#how-it-works', label: t.nav.boatToDoor },
    { href: '/#delivery-zones', label: t.nav.karachiZones },
    { href: '/admin', label: t.nav.harborAdmin },
  ];

  const nextLocale = locale === 'ur' ? 'en' : 'ur';
  const toggleLabel = locale === 'ur' ? t.nav.switchToEnglish : t.nav.switchToUrdu;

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
                <button
                  type="button"
                  onClick={() => {
                    setLocale(nextLocale);
                    setMobileMenuOpen(false);
                  }}
                  className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-sand-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-ocean-900 hover:bg-ocean-50"
                >
                  <Languages className="h-4 w-4 text-ocean-600" />
                  <span>{toggleLabel}</span>
                </button>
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLocale(nextLocale)}
            className="h-9 rounded-xl px-3 text-xs font-bold"
            aria-label={`Switch language to ${toggleLabel}`}
          >
            <Languages className="h-3.5 w-3.5 text-ocean-600" />
            <span>{toggleLabel}</span>
          </Button>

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
