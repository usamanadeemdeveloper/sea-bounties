'use client';

import { Check, Mic, Send, Sparkles, Square } from 'lucide-react';
import type { StoreSettings } from '@/features/catalog/types/catalog.types';
import { useAdminCopilot } from '../hooks/useAdminCopilot';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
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

const QUICK_PROMPTS = [
  'Launch 25kg White Pomfret from Keamari at 2800',
  'Pause storefront orders for today',
  'Confirm latest pending order',
];

export function AdminCopilotSheet({ storeSettings }: { storeSettings: StoreSettings }) {
  const {
    open,
    setOpen,
    prompt,
    setPrompt,
    isThinking,
    isExecuting,
    plan,
    setPlan,
    provider,
    errorMessage,
    submitPrompt,
    confirmPlan,
  } = useAdminCopilot(storeSettings);

  const { isRecording, isTranscribing, voiceError, toggleRecording } = useVoiceRecorder({
    context: 'admin',
    onTranscribed: (transcript) => {
      setPrompt(transcript);
      void submitPrompt(transcript);
    },
  });

  const isBusy = isThinking || isTranscribing || isExecuting;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button type="button" variant="secondary" size="sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Copilot</span>
          </Button>
        }
      />
      <SheetContent
        side="right"
        className="flex w-full flex-col border-sand-200 bg-sand-50 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-sand-200 bg-white px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ocean-950">
            <Sparkles className="h-4 w-4 text-coral-500" />
            Harbor AI Copilot
          </SheetTitle>
          <SheetDescription className="text-xs text-ocean-900/70">
            Type or speak in Urdu/English. Nothing changes until you tap Confirm.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-900/60">
              Quick Commands
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isBusy || isRecording}
                  onClick={() => {
                    setPrompt(q);
                    void submitPrompt(q);
                  }}
                  className="cursor-pointer rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-ocean-950 transition-colors hover:border-ocean-500 hover:bg-ocean-50/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitPrompt();
            }}
            className="space-y-2.5"
          >
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isBusy || isRecording}
              rows={3}
              placeholder={
                isRecording
                  ? 'Listening to your voice command...'
                  : "Type or tap Voice: e.g. '25 kilo White Pomfret Keamari se 2800 mein launch kar do'"
              }
              className="rounded-xl border-sand-200 bg-white text-sm text-ocean-950 disabled:cursor-not-allowed disabled:opacity-60"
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
                {isThinking ? 'Thinking...' : 'Prepare Action'}
              </Button>
            </div>
          </form>

          {(errorMessage || voiceError) && (
            <p className="rounded-xl bg-coral-500/10 px-3.5 py-2.5 text-xs font-medium text-coral-600">
              {voiceError || errorMessage}
            </p>
          )}

          {(isThinking || isTranscribing) && (
            <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
              <CardContent className="space-y-3 p-4">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          )}

          {plan && !isThinking && (
            <Card className="rounded-2xl border border-ocean-500/30 bg-white shadow-sm">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={plan.action === 'clarify' ? 'coral' : 'ocean'}>
                    {plan.action === 'clarify' ? 'Need Detail' : 'Ready to Confirm'}
                  </Badge>
                  {provider && (
                    <span className="text-[11px] font-medium uppercase text-ocean-900/50">
                      via {provider}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-ocean-950">{plan.summary}</p>

                {plan.action !== 'clarify' && (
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
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
