'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Maximize2, Mic, Minimize2, RotateCcw, Send, Sparkles, Square } from 'lucide-react';
import type { StoreSettings } from '@/features/catalog/types/catalog.types';
import { ADMIN_COPILOT_QUICK_PROMPTS } from '../constants/copilotPrompts';
import { useAdminCopilot } from '../hooks/useAdminCopilot';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import type { CopilotModalPrefill } from '../types/ai.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface AdminCopilotSheetProps {
  storeSettings: StoreSettings;
  onOpenPrefilledModal?: (prefill: CopilotModalPrefill) => void;
  triggerClassName?: string;
}

export function AdminCopilotSheet({
  storeSettings,
  onOpenPrefilledModal,
  triggerClassName,
}: AdminCopilotSheetProps) {
  const [isFullWindow, setIsFullWindow] = useState(false);
  const {
    open,
    setOpen,
    prompt,
    setPrompt,
    messages,
    resetChat,
    isThinking,
    isExecuting,
    plan,
    setPlan,
    provider,
    errorMessage,
    submitPrompt,
    confirmPlan,
  } = useAdminCopilot(storeSettings, onOpenPrefilledModal);

  const { isRecording, isTranscribing, voiceError, toggleRecording } = useVoiceRecorder({
    context: 'admin',
    onTranscribed: (transcript) => {
      void submitPrompt(transcript);
    },
  });

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [open, messages, isThinking]);

  const isBusy = isThinking || isTranscribing || isExecuting;
  const showConfirmCard =
    plan &&
    !isThinking &&
    plan.action !== 'clarify' &&
    plan.action !== 'open_species_modal' &&
    plan.action !== 'open_category_modal' &&
    plan.action !== 'open_batch_modal' &&
    plan.action !== 'open_restock_modal';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button type="button" variant="secondary" size="sm" className={triggerClassName}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Copilot</span>
          </Button>
        }
      />
      <SheetContent
        side="right"
        className={`flex flex-col border-sand-200 bg-sand-50 p-0 transition-[width,max-width] duration-200 ${
          isFullWindow
            ? 'data-[side=right]:w-screen data-[side=right]:max-w-none data-[side=right]:sm:max-w-none data-[side=right]:border-l-0'
            : 'data-[side=right]:w-full data-[side=right]:sm:max-w-md'
        }`}
      >
        <SheetHeader className="border-b border-sand-200 bg-white px-5 py-4 text-left">
          <div
            className={`flex items-center justify-between gap-2 pr-7 ${
              isFullWindow ? 'mx-auto w-full max-w-3xl' : ''
            }`}
          >
            <div>
              <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ocean-950">
                <Sparkles className="h-4 w-4 text-coral-500" />
                Harbor AI Copilot
              </SheetTitle>
              <SheetDescription className="mt-0.5 text-xs text-ocean-900/70">
                Tap a quick action, type, or speak in Urdu/English. I&apos;ll ask for missing details and open prefilled forms.
              </SheetDescription>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={resetChat}
                  disabled={isBusy}
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </Button>
              )}
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setIsFullWindow((prev) => !prev)}
                      aria-label={isFullWindow ? 'Exit full window' : 'Open full window'}
                    >
                      {isFullWindow ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  }
                />
                <TooltipContent>
                  {isFullWindow ? 'Exit full window' : 'Open full window'}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-5">
          <div className={`space-y-4 ${isFullWindow ? 'mx-auto max-w-3xl py-2' : ''}`}>
            {messages.length === 0 && (
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-900/60">
                  Quick Actions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ADMIN_COPILOT_QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isBusy || isRecording}
                      onClick={() => void submitPrompt(q)}
                      className="cursor-pointer rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-left text-xs font-semibold text-ocean-950 transition-colors hover:border-ocean-500 hover:bg-ocean-50/40 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.length > 0 && (
              <div className="space-y-3">
                {messages.map((msg, idx) => (
                  <div
                    key={`${msg.role}-${idx}`}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'user' ? (
                      <div className="max-w-[85%] rounded-2xl bg-ocean-900 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-white sm:text-sm">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="max-w-[90%] rounded-2xl border border-sand-200 bg-white px-3.5 py-2.5 shadow-xs">
                        <MarkdownMessage content={msg.content} className="text-xs sm:text-sm" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {(isThinking || isTranscribing) && (
              <Card className="mr-6 rounded-2xl border border-sand-200 bg-white shadow-sm">
                <CardContent className="space-y-2.5 p-3.5">
                  <Skeleton className="h-4 w-24 rounded-full" />
                  <Skeleton className="h-3.5 w-full" />
                </CardContent>
              </Card>
            )}

            {showConfirmCard && (
              <Card className="rounded-2xl border border-ocean-500/30 bg-white shadow-sm">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="ocean">Ready to Confirm</Badge>
                    {provider && (
                      <span className="text-[11px] font-medium uppercase text-ocean-900/50">
                        via {provider}
                      </span>
                    )}
                  </div>

                  <MarkdownMessage content={plan.summary} className="font-medium" />

                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isExecuting}
                      onClick={() => setPlan(null)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isExecuting}
                      onClick={confirmPlan}
                      className="flex-1"
                    >
                      <Check className="h-4 w-4" />
                      {isExecuting ? 'Applying...' : 'Confirm'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {(errorMessage || voiceError) && (
              <p className="rounded-xl bg-coral-500/10 px-3.5 py-2.5 text-xs font-medium text-coral-600">
                {voiceError || errorMessage}
              </p>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-sand-200 bg-white p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitPrompt();
            }}
            className={`space-y-2.5 ${isFullWindow ? 'mx-auto max-w-3xl' : ''}`}
          >
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isBusy || isRecording}
              rows={2}
              placeholder={
                isRecording
                  ? 'Listening to your voice command...'
                  : messages.length > 0
                    ? 'Reply with text or tap Voice...'
                    : "Type or speak: e.g. 'Add Golden Snapper' or 'Restock White Pomfret +10kg'"
              }
              className="rounded-xl border-sand-200 bg-sand-50/40 text-sm text-ocean-950 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant={isRecording ? 'secondary' : 'outline'}
                onClick={toggleRecording}
                disabled={isThinking || isTranscribing || isExecuting}
                className={isRecording ? 'animate-pulse' : ''}
                aria-label={isRecording ? 'Stop recording' : 'Speak command in Urdu or English'}
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>
                  {isRecording ? 'Stop' : isTranscribing ? 'Listening...' : 'Voice'}
                </span>
              </Button>
              <Button
                type="submit"
                disabled={isBusy || isRecording || !prompt.trim()}
                className="flex-1"
              >
                <Send className="h-4 w-4" />
                {isThinking ? 'Thinking...' : 'Send'}
              </Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
