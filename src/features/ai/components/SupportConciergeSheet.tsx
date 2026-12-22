'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Maximize2, MessageCircle, Mic, RotateCcw, Send, Sparkles, Square } from 'lucide-react';
import { SUPPORT_USER_MESSAGE_MAX_CHARS } from '../constants/supportChat';
import { useSupportConcierge } from '../hooks/useSupportConcierge';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { MarkdownMessage } from '@/components/ui/MarkdownMessage';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function SupportConciergeSheet({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const pathname = usePathname();
  const { isRtl, t } = useLocale();
  const {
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
  } = useSupportConcierge();

  const { isRecording, isTranscribing, voiceError, toggleRecording } = useVoiceRecorder({
    context: 'support',
    onTranscribed: (transcript) => {
      void sendMessage(transcript);
    },
  });

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (defaultOpen) {
      setOpen(true);
    }
  }, [defaultOpen, setOpen]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [open, messages, isWaitingFirstToken]);

  if (pathname.startsWith('/admin') || pathname.startsWith('/concierge')) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 z-40 sm:bottom-6 ${
        isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
      }`}
    >
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              variant="primary"
              size="md"
              className="h-11 rounded-full px-4 shadow-lg"
            >
              <MessageCircle className="h-4 w-4 text-coral-500" />
              <span>{t.concierge.buttonLabel}</span>
            </Button>
          }
        />

        <SheetContent
          side={isRtl ? 'left' : 'right'}
          className="flex w-full flex-col border-sand-200 bg-sand-50 p-0 sm:max-w-md"
        >
          <SheetHeader className="border-b border-sand-200 bg-white px-5 py-4 text-start">
            <div className="flex items-center justify-between gap-2 pr-7">
              <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ocean-950">
                <Sparkles className="h-4 w-4 text-coral-500" />
                {t.concierge.title}
              </SheetTitle>
              <div className="flex items-center gap-1">
                {queuedCount > 0 && (
                  <Badge variant="sand">
                    {t.concierge.queued} ({queuedCount})
                  </Badge>
                )}
                {messages.length > 1 && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={resetChat}
                          aria-label={t.concierge.newChat}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      }
                    />
                    <TooltipContent>{t.concierge.newChat}</TooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Link
                        href="/concierge"
                        onClick={() => setOpen(false)}
                        aria-label="Open full chat window"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ocean-900/70 transition-colors hover:bg-sand-100 hover:text-ocean-950"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />
                  <TooltipContent>Open full chat window</TooltipContent>
                </Tooltip>
              </div>
            </div>
            <SheetDescription className="text-xs text-ocean-900/70">
              {t.concierge.subtitle}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pb-1">
                {t.concierge.starters.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isRecording || isTranscribing}
                    onClick={() => void sendMessage(q)}
                    className="cursor-pointer rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-xs font-medium text-ocean-950 transition-colors hover:border-ocean-500 hover:bg-ocean-50/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] rounded-2xl bg-ocean-900 px-3.5 py-2.5 text-sm leading-relaxed text-white">
                    {msg.content}
                  </div>
                ) : (
                  <div className="max-w-[90%] rounded-2xl border border-sand-200 bg-white px-3.5 py-2.5 shadow-xs">
                    <MarkdownMessage content={msg.content} />
                  </div>
                )}
              </div>
            ))}

            {(isWaitingFirstToken || isTranscribing) && (
              <div className="flex justify-start">
                <div className="w-60 space-y-2 rounded-2xl border border-sand-200 bg-white p-3.5 shadow-xs">
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              </div>
            )}

            {(errorMessage || voiceError) && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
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
            className="flex items-center gap-2 border-t border-sand-200 bg-white p-3.5"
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
              className="h-10 flex-1 rounded-xl border-sand-200 bg-sand-50/50 text-sm text-ocean-950 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="submit"
                    size="icon"
                    disabled={isRecording || isTranscribing || !input.trim()}
                    aria-label={isLoading ? 'Queue message' : t.concierge.send}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                }
              />
              <TooltipContent>{isLoading ? t.concierge.queued : t.concierge.send}</TooltipContent>
            </Tooltip>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
