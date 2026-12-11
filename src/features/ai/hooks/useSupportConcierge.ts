'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AiChatMessage } from '@/lib/ai/provider';

const INITIAL_MESSAGE: AiChatMessage = {
  role: 'assistant',
  content:
    "Assalam-o-Alaikum! Ask me what's fresh at Keamari today, which fish suits your recipe, or delivery fees for your Karachi area.",
};

export function useSupportConcierge() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingFirstToken, setIsWaitingFirstToken] = useState(false);
  const [queuedPrompts, setQueuedPrompts] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isStreamingRef = useRef(false);
  const messagesRef = useRef<AiChatMessage[]>(messages);
  messagesRef.current = messages;

  const runStream = useCallback(async (text: string) => {
    isStreamingRef.current = true;
    setIsLoading(true);
    setIsWaitingFirstToken(true);
    setErrorMessage(null);

    const nextMessages: AiChatMessage[] = [
      ...messagesRef.current,
      { role: 'user', content: text },
    ];
    setMessages(nextMessages);

    try {
      const res = await fetch('/api/ai/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-10) }),
      });

      if (!res.ok || !res.body) {
        let message = 'Could not get a reply right now.';
        try {
          const errJson = (await res.json()) as { message?: string };
          if (errJson.message) message = errJson.message;
        } catch {
          // Ignore non-JSON error
        }
        setErrorMessage(message);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let addedBubble = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;

        accumulated += chunk;
        if (!addedBubble) {
          addedBubble = true;
          setIsWaitingFirstToken(false);
          setMessages((prev) => [...prev, { role: 'assistant', content: accumulated }]);
        } else {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIdx = updated.length - 1;
            if (lastIdx >= 0 && updated[lastIdx]?.role === 'assistant') {
              updated[lastIdx] = { role: 'assistant', content: accumulated };
            }
            return updated;
          });
        }
      }

      if (!addedBubble) {
        setErrorMessage('Received an empty reply. Please try again.');
      }
    } catch {
      setErrorMessage('Network error. Please try again.');
    } finally {
      isStreamingRef.current = false;
      setIsWaitingFirstToken(false);
      setIsLoading(false);
    }
  }, []);

  // Automatically process queued messages one-by-one when current stream ends
  useEffect(() => {
    if (!isLoading && queuedPrompts.length > 0 && !isStreamingRef.current) {
      const [nextPrompt, ...rest] = queuedPrompts;
      setQueuedPrompts(rest);
      if (nextPrompt) {
        void runStream(nextPrompt);
      }
    }
  }, [isLoading, queuedPrompts, runStream]);

  const sendMessage = useCallback(
    async (customText?: string) => {
      const text = (customText ?? input).trim();
      if (!text) return;
      if (!customText) setInput('');

      if (isStreamingRef.current) {
        setQueuedPrompts((prev) => [...prev, text]);
        return;
      }

      await runStream(text);
    },
    [input, runStream]
  );

  return {
    open,
    setOpen,
    messages,
    input,
    setInput,
    isLoading,
    isWaitingFirstToken,
    queuedCount: queuedPrompts.length,
    errorMessage,
    sendMessage,
  };
}
