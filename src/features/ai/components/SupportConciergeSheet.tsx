'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle, Mic, Send, Sparkles, Square } from 'lucide-react';
import { useSupportConcierge } from '../hooks/useSupportConcierge';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function SupportConciergeSheet() {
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
  } = useSupportConcierge();

  const { isRecording, isTranscribing, voiceError, toggleRecording } = useVoiceRecorder({
    context: 'support',
    onTranscribed: (transcript) => {
      void sendMessage(transcript);
    },
  });

  if (pathname.startsWith('/admin')) {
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
            <div className="flex items-center justify-between gap-2">
              <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ocean-950">
                <Sparkles className="h-4 w-4 text-coral-500" />
                {t.concierge.title}
              </SheetTitle>
              {queuedCount > 0 && (
                <Badge variant="sand">
                  {t.concierge.queued} ({queuedCount})
                </Badge>
              )}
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
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-ocean-900 text-white'
                      : 'border border-sand-200 bg-white text-ocean-950 shadow-xs'
                  }`}
                >
                  {msg.content}
                </div>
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
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-center gap-2 border-t border-sand-200 bg-white p-3.5"
          >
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
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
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
            <Button
              type="submit"
              size="icon"
              disabled={isRecording || isTranscribing || !input.trim()}
              aria-label={isLoading ? 'Queue message' : 'Send message'}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
