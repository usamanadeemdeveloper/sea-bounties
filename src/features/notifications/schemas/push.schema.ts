import { z } from 'zod';
import type { ApiEndpointContract } from '@/lib/api/httpClient';

export const pushSubscribeSchema = z.object({
  endpoint: z.url(),
  keys: z.object({
    p256dh: z.string().min(10),
    auth: z.string().min(5),
  }),
  customerPhone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .or(z.literal(''))
    .transform((v) => v || undefined),
  speciesId: z.uuid().optional(),
});

export type PushSubscribeRequest = z.infer<typeof pushSubscribeSchema>;

export interface PushSubscribeResponse {
  ok: boolean;
  demo?: boolean;
}

export type PushSubscribeEndpoint = ApiEndpointContract<
  PushSubscribeRequest,
  PushSubscribeResponse
>;
