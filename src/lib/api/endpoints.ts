export const API_ENDPOINTS = {
  ai: {
    admin: '/api/ai/admin',
    support: '/api/ai/support',
    voice: '/api/ai/voice',
    proactiveAlerts: '/api/ai/proactive-alerts',
  },
  orders: {
    paymentProof: '/api/orders/payment-proof',
  },
  push: {
    subscribe: '/api/push/subscribe',
  },
} as const;

export const EXTERNAL_API_ENDPOINTS = {
  gemini: {
    generateContent: (model: string, apiKey: string) =>
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    streamGenerateContent: (model: string, apiKey: string) =>
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
  },
  groq: {
    chatCompletions: 'https://api.groq.com/openai/v1/chat/completions',
    audioTranscriptions: 'https://api.groq.com/openai/v1/audio/transcriptions',
  },
} as const;
