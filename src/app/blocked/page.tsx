import type { Metadata } from 'next';
import { ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Temporarily Blocked — Sea Bounties Karachi',
  robots: { index: false, follow: false },
};

interface BlockedPageProps {
  searchParams: Promise<{ until?: string }>;
}

function formatUntil(until: string | undefined): string | null {
  if (!until || until === 'permanent') return null;
  const ms = Number(until);
  if (!Number.isFinite(ms) || ms <= Date.now()) return null;
  return new Intl.DateTimeFormat('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Karachi',
  }).format(new Date(ms));
}

export default async function BlockedPage({ searchParams }: BlockedPageProps) {
  const { until } = await searchParams;
  const endsAt = formatUntil(until);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-500/10 text-coral-600">
        <ShieldAlert className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold text-ocean-950">
        {until === 'permanent' ? 'This connection is blocked' : 'Temporarily blocked'}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ocean-900/75">
        We noticed unusual activity from your connection, so access is paused.
        {endsAt ? ` You can try again after ${endsAt} (Karachi time).` : ''}
        {until === 'permanent' ? ' If you think this is a mistake, please contact us.' : ''}
      </p>
      <p className="mt-2 text-xs text-ocean-900/60">
        Shared Wi-Fi or mobile networks can trigger this by accident. If that is you, we are sorry.
      </p>
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}`}
          className="mt-6 inline-flex h-10 items-center rounded-xl border border-sand-200 bg-white px-5 text-sm font-semibold text-ocean-950 hover:bg-sand-50"
        >
          Contact us on WhatsApp
        </a>
      )}
    </main>
  );
}
