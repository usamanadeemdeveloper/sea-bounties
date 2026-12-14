import { runSupportConciergeStream } from '@/features/ai/services/supportConcierge.service';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';

export const POST = withApiHandler(API_ROUTE_POLICIES.aiSupport, async ({ body }) => {
  const streamRes = await runSupportConciergeStream(body.messages);

  return new Response(streamRes.stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-AI-Provider': streamRes.provider,
    },
  });
});
