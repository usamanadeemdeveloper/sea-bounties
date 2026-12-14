import { NextResponse } from 'next/server';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';
import {
  runAdminCopilotPlan,
  runAdminSpeciesAutofill,
} from '@/features/ai/services/adminCopilot.service';

export const POST = withApiHandler(API_ROUTE_POLICIES.aiAdmin, async ({ body }) => {
  const { mode, prompt, messages } = body;

  if (mode === 'autofill_species') {
    return NextResponse.json(await runAdminSpeciesAutofill(prompt));
  }

  return NextResponse.json(await runAdminCopilotPlan({ prompt, messages }));
});
