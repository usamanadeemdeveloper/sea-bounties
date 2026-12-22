import { SUPPORT_USER_MESSAGE_MAX_CHARS } from '@/features/ai/constants/supportChat';
import {
  adminCopilotRequestSchema,
  supportChatRequestSchema,
} from '@/features/ai/schemas/ai.schema';
import { pushSubscribeSchema } from '@/features/notifications/schemas/push.schema';
import {
  checkAiAdminRateLimit,
  checkAiSupportRateLimit,
  checkPaymentProofRateLimit,
  checkPushSubscribeRateLimit,
} from '@/lib/security/rateLimit';

export const API_ROUTE_POLICIES = {
  aiAdmin: {
    requireAdmin: true,
    rateLimit: {
      check: checkAiAdminRateLimit,
      message: 'Too many AI requests. Wait a moment.',
    },
    bodySchema: adminCopilotRequestSchema,
    invalidBodyMessage: 'Enter a valid prompt.',
    errorContext: 'api/ai/admin',
  },
  aiSupport: {
    rateLimit: {
      check: checkAiSupportRateLimit,
      message: 'Please wait a few minutes before sending more messages.',
    },
    bodySchema: supportChatRequestSchema,
    invalidBodyMessage: `Please enter a message of up to ${SUPPORT_USER_MESSAGE_MAX_CHARS} characters.`,
    errorContext: 'api/ai/support',
  },
  aiVoice: {
    errorContext: 'api/ai/voice',
  },
  proactiveAlerts: {
    requireAdmin: true,
    errorContext: 'api/ai/proactive-alerts',
  },
  paymentProof: {
    rateLimit: {
      check: checkPaymentProofRateLimit,
      message: 'Too many upload attempts. Please wait a few minutes and try again.',
    },
    errorContext: 'api/orders/payment-proof',
  },
  pushSubscribe: {
    rateLimit: {
      check: checkPushSubscribeRateLimit,
      message: 'Too many subscription requests. Try again shortly.',
    },
    bodySchema: pushSubscribeSchema,
    invalidBodyMessage: 'Invalid push subscription.',
    errorContext: 'api/push/subscribe',
  },
} as const;
