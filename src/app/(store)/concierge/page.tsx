import type { Metadata } from 'next';
import { FullConciergeChat } from '@/features/ai/components/FullConciergeChat';

export const metadata: Metadata = {
  title: 'Catch Concierge AI — Sea Bounties Karachi',
  description:
    'Ask our AI seafood specialist about today’s fresh Keamari catch, cuts, and Karachi delivery zones.',
};

export default function ConciergePage() {
  return <FullConciergeChat />;
}
