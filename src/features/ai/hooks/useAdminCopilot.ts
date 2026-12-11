'use client';

import { useState, useTransition } from 'react';
import type { StoreSettings } from '@/features/catalog/types/catalog.types';
import { createBatchAction } from '@/features/admin/actions/batch.action';
import { updateOrderStatusAction } from '@/features/admin/actions/orderStatus.action';
import { updateStoreSettingsAction } from '@/features/admin/actions/settings.action';
import { useToast } from '@/components/ui/ToastContext';
import type { AdminCopilotPlan } from '../schemas/ai.schema';

export function useAdminCopilot(storeSettings: StoreSettings) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [plan, setPlan] = useState<AdminCopilotPlan | null>(null);
  const [provider, setProvider] = useState<'gemini' | 'groq' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExecuting, startTransition] = useTransition();
  const { showToast } = useToast();

  async function submitPrompt(customPrompt?: string) {
    const text = (customPrompt ?? prompt).trim();
    if (!text || isThinking) return;

    setIsThinking(true);
    setErrorMessage(null);
    setPlan(null);

    try {
      const res = await fetch('/api/ai/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'command', prompt: text }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        provider?: 'gemini' | 'groq';
        plan?: AdminCopilotPlan;
        message?: string;
      };

      if (!res.ok || !data.ok || !data.plan) {
        setErrorMessage(data.message ?? 'Could not process command.');
        return;
      }

      setProvider(data.provider ?? null);
      setPlan(data.plan);
    } catch {
      setErrorMessage('Network error while contacting AI Copilot.');
    } finally {
      setIsThinking(false);
    }
  }

  function confirmPlan() {
    if (!plan || plan.action === 'clarify') return;

    startTransition(async () => {
      const formData = new FormData();
      let result: { status: string; message?: string } = { status: 'error' };

      if (plan.action === 'launch_batch') {
        formData.set('speciesId', plan.speciesId);
        formData.set('harborSource', plan.harborSource);
        formData.set('pricePerKgPkr', String(plan.pricePerKgPkr));
        formData.set('totalGrams', String(plan.totalGrams));
        result = await createBatchAction({ status: 'idle' }, formData);
      } else if (plan.action === 'launch_batches') {
        let createdCount = 0;
        for (const item of plan.batches) {
          const batchData = new FormData();
          batchData.set('speciesId', item.speciesId);
          batchData.set('harborSource', item.harborSource);
          batchData.set('pricePerKgPkr', String(item.pricePerKgPkr));
          batchData.set('totalGrams', String(item.totalGrams));
          const res = await createBatchAction({ status: 'idle' }, batchData);
          if (res.status !== 'success') {
            result = res;
            break;
          }
          createdCount += 1;
          result = { status: 'success', message: `Launched ${createdCount} morning batches.` };
        }
      } else if (plan.action === 'update_order_status') {
        formData.set('orderId', plan.orderId);
        formData.set('status', plan.status);
        result = await updateOrderStatusAction({ status: 'idle' }, formData);
      } else if (plan.action === 'toggle_store') {
        formData.set('heroBadgeText', storeSettings.heroBadgeText);
        formData.set('harborNotice', plan.harborNotice ?? storeSettings.harborNotice ?? '');
        if (plan.isStoreOpen) {
          formData.set('isStoreOpen', 'on');
        }
        result = await updateStoreSettingsAction({ status: 'idle' }, formData);
      }

      if (result.status === 'success') {
        showToast(result.message ?? 'Action completed by Copilot.', 'success');
        setPlan(null);
        setPrompt('');
        setOpen(false);
      } else {
        showToast(result.message ?? 'Could not execute action.', 'error');
      }
    });
  }

  return {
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
  };
}
