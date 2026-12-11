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
  const [queuedCount, setQueuedCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isStreamingRef = useRef(false);
  const queueRef = useRef<string[]>([]);
  const messagesRef = useRef<AiChatMessage[]>(messages);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runStream = useCallback(async (initialPrompt: string) => {
    isStreamingRef.current = true;
    setIsLoading(true);

    let conversation = [...messagesRef.current];
    let currentPrompt: string | undefined = initialPrompt;

    try {
      while (currentPrompt) {
        setIsWaitingFirstToken(true);
        setErrorMessage(null);

        const nextMessages: AiChatMessage[] = [
          ...conversation,
          { role: 'user', content: currentPrompt },
        ];
        conversation = nextMessages;
        setMessages(nextMessages);

        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
          const res = await fetch('/api/ai/support', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: nextMessages.slice(-10) }),
            signal: controller.signal,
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
          } else {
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
                conversation = [...conversation, { role: 'assistant', content: accumulated }];
                setMessages(conversation);
              } else {
                const updated = [...conversation];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx]?.role === 'assistant') {
                  updated[lastIdx] = { role: 'assistant', content: accumulated };
                }
                conversation = updated;
                setMessages(conversation);
              }
            }

            if (!addedBubble && !controller.signal.aborted) {
              setErrorMessage('Received an empty reply. Please try again.');
            }
          }
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            break;
          }
          setErrorMessage('Network error. Please try again.');
        }

        currentPrompt = queueRef.current.shift();
        setQueuedCount(queueRef.current.length);
      }
    } finally {
      abortControllerRef.current = null;
      isStreamingRef.current = false;
      setIsWaitingFirstToken(false);
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (customText?: string) => {
      const text = (customText ?? input).trim();
      if (!text) return;
      if (!customText) setInput('');

      if (isStreamingRef.current) {
        queueRef.current.push(text);
        setQueuedCount(queueRef.current.length);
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
    queuedCount,
    errorMessage,
    sendMessage,
  };
}
