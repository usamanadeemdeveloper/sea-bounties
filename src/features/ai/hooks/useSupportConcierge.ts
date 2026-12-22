'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { HttpError, httpClient } from '@/lib/api/httpClient';
import type { AiChatMessage } from '@/lib/ai/provider';
import { SUPPORT_USER_MESSAGE_MAX_CHARS } from '../constants/supportChat';
import { SupportConciergeEndpoint } from '../types/ai.types';

const STORAGE_KEY = 'sb_concierge_messages_v1';

const INITIAL_MESSAGE: AiChatMessage = {
  role: 'assistant',
  content:
    "Assalam-o-Alaikum! Ask me what's fresh at Keamari today, which fish suits your recipe, or delivery fees for your Karachi area.",
};

function readStoredMessages(): AiChatMessage[] {
  if (typeof window === 'undefined') return [INITIAL_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [INITIAL_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (m) =>
          typeof m === 'object' &&
          m !== null &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string'
      )
    ) {
      return parsed as AiChatMessage[];
    }
  } catch {
    // Ignore storage parse errors
  }
  return [INITIAL_MESSAGE];
}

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
    const id = queueMicrotask(() => {
      setMessages(readStoredMessages());
    });
    return () => {
      void id;
    };
  }, []);

  useEffect(() => {
    messagesRef.current = messages;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const resetChat = useCallback(() => {
    abortControllerRef.current?.abort();
    queueRef.current = [];
    setQueuedCount(0);
    setErrorMessage(null);
    setMessages([INITIAL_MESSAGE]);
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
          const stream = await httpClient.postStream<SupportConciergeEndpoint>(
            API_ENDPOINTS.ai.support,
            { messages: nextMessages.slice(-10) },
            { signal: controller.signal }
          );

          const reader = stream.getReader();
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
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            break;
          }
          setErrorMessage(
            err instanceof HttpError ? err.message : 'Network error. Please try again.'
          );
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
      // Voice notes skip the input box, so the limit is applied here too.
      const text = (customText ?? input).trim().slice(0, SUPPORT_USER_MESSAGE_MAX_CHARS);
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
    resetChat,
  };
}
