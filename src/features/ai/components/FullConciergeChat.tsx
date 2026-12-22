'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mic, RotateCcw, Send, Sparkles, Square } from 'lucide-react';
import { SUPPORT_USER_MESSAGE_MAX_CHARS } from '../constants/supportChat';
import { useSupportConcierge } from '../hooks/useSupportConcierge';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { MarkdownMessage } from '@/components/ui/MarkdownMessage';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function FullConciergeChat() {
  const { t } = useLocale();
  const {
    messages,
    input,
    setInput,
    isLoading,
    isWaitingFirstToken,
    queuedCount,
    errorMessage,
    sendMessage,
    resetChat,
  } = useSupportConcierge();

  const { isRecording, isTranscribing, voiceError, toggleRecording } = useVoiceRecorder({
    context: 'support',
    onTranscribed: (transcript) => {
      void sendMessage(transcript);
    },
  });

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isWaitingFirstToken]);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-3xl flex-col px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ocean-900 text-white shadow-sm">
            <Sparkles className="h-5 w-5 text-coral-500" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-ocean-950 sm:text-xl">
              {t.concierge.title}
            </h1>
            <p className="text-xs text-ocean-900/70">{t.concierge.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {queuedCount > 0 && (
            <Badge variant="sand">
              {t.concierge.queued} ({queuedCount})
            </Badge>
          )}
          {messages.length > 1 && (
            <Button type="button" variant="outline" size="sm" onClick={resetChat}>
              <RotateCcw className="h-3.5 w-3.5" />
              {t.concierge.newChat}
            </Button>
          )}
          <Link
            href="/#todays-catch"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sand-200 bg-white px-3 text-xs font-semibold text-ocean-900 transition-colors hover:bg-sand-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.concierge.shopCatch}
          </Link>
        </div>
      </div>

      <div className="flex-1 space-y-5 py-6">
        {messages.length === 1 && (
          <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-xs">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-ocean-900/55">
              {t.concierge.quickQuestions}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.concierge.starters.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isRecording || isTranscribing}
                  onClick={() => void sendMessage(q)}
                  className="cursor-pointer rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2 text-xs font-semibold text-ocean-950 transition-colors hover:border-ocean-500 hover:bg-ocean-50/60 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'user' ? (
              <div className="max-w-[85%] rounded-2xl bg-ocean-900 px-4 py-3 text-sm leading-relaxed text-white shadow-xs sm:max-w-[75%]">
                {msg.content}
              </div>
            ) : (
              <div className="max-w-[92%] rounded-2xl border border-sand-200 bg-white px-4 py-3.5 shadow-xs sm:max-w-[85%]">
                <MarkdownMessage content={msg.content} />
              </div>
            )}
          </div>
        ))}

        {(isWaitingFirstToken || isTranscribing) && (
          <div className="flex justify-start">
            <div className="w-72 space-y-2 rounded-2xl border border-sand-200 bg-white p-4 shadow-xs">
              <Skeleton className="h-3.5 w-4/5" />
              <Skeleton className="h-3.5 w-3/5" />
            </div>
          </div>
        )}

        {(errorMessage || voiceError) && (
          <p className="rounded-xl bg-coral-500/10 px-3.5 py-2.5 text-xs font-medium text-coral-600">
            {voiceError || errorMessage}
          </p>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="sticky bottom-4 flex items-center gap-2 rounded-2xl border border-sand-200 bg-white p-2.5 shadow-md"
      >
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon"
                variant={isRecording ? 'secondary' : 'outline'}
                onClick={toggleRecording}
                disabled={isTranscribing || isLoading}
                className={isRecording ? 'animate-pulse' : ''}
                aria-label={isRecording ? 'Stop recording' : 'Speak in Urdu or English'}
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
            }
          />
          <TooltipContent>
            {isRecording ? 'Stop recording' : 'Speak in Urdu or English'}
          </TooltipContent>
        </Tooltip>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={SUPPORT_USER_MESSAGE_MAX_CHARS}
          placeholder={
            isRecording
              ? t.concierge.listening
              : isLoading
                ? t.concierge.queuedPlaceholder
                : t.concierge.inputPlaceholder
          }
          disabled={isRecording || isTranscribing}
          className="h-11 flex-1 border-0 bg-transparent text-sm text-ocean-950 shadow-none focus-visible:ring-0"
        />
        <Button
          type="submit"
          size="md"
          disabled={isRecording || isTranscribing || !input.trim()}
          aria-label={t.concierge.send}
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">{t.concierge.send}</span>
        </Button>
      </form>
    </div>
  );
}
