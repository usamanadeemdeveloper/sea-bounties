'use client';

import { useState, useTransition } from 'react';
import type { StoreSettings } from '@/features/catalog/types/catalog.types';
import { createBatchAction } from '@/features/admin/actions/batch.action';
import { updateOrderStatusAction } from '@/features/admin/actions/orderStatus.action';
import { updateStoreSettingsAction } from '@/features/admin/actions/settings.action';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { HttpError, httpClient } from '@/lib/api/httpClient';
import { useToast } from '@/components/ui/ToastContext';
import type {
  AdminCopilotCommandEndpoint,
  AdminCopilotPlan,
  CopilotChatMessage,
  CopilotModalPrefill,
} from '../types/ai.types';

function toModalPrefill(plan: AdminCopilotPlan): CopilotModalPrefill | null {
  if (plan.action === 'open_species_modal') {
    return {
      type: 'species',
      data: {
        name: plan.name,
        localName: plan.localName,
        categoryId: plan.categoryId,
        originWaters: plan.originWaters,
        tasteProfile: plan.tasteProfile,
        description: plan.description,
        allowedCutIds: plan.cutOptionIds,
      },
    };
  }

  if (plan.action === 'open_category_modal') {
    return {
      type: 'category',
      data: {
        name: plan.name,
        description: plan.description,
      },
    };
  }

  if (plan.action === 'open_batch_modal') {
    return {
      type: 'batch',
      data: {
        speciesId: plan.speciesId,
        harborSource: plan.harborSource,
        pricePerKgPkr: plan.pricePerKgPkr,
        totalGrams: plan.totalGrams,
      },
    };
  }

  if (plan.action === 'open_restock_modal') {
    return {
      type: 'restock',
      data: {
        batchId: plan.batchId,
        remainingGrams: plan.remainingGrams,
        pricePerKgPkr: plan.pricePerKgPkr,
      },
    };
  }

  return null;
}

export function useAdminCopilot(
  storeSettings: StoreSettings,
  onOpenPrefilledModal?: (prefill: CopilotModalPrefill) => void
) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<CopilotChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [plan, setPlan] = useState<AdminCopilotPlan | null>(null);
  const [provider, setProvider] = useState<'gemini' | 'groq' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExecuting, startTransition] = useTransition();
  const { showToast } = useToast();

  function resetChat() {
    setMessages([]);
    setPlan(null);
    setErrorMessage(null);
    setPrompt('');
  }

  async function submitPrompt(customPrompt?: string) {
    const text = (customPrompt ?? prompt).trim();
    if (!text || isThinking) return;

    const nextMessages: CopilotChatMessage[] = [
      ...messages,
      { role: 'user', content: text },
    ];

    setMessages(nextMessages);
    setPrompt('');
    setIsThinking(true);
    setErrorMessage(null);
    setPlan(null);

    try {
      const data = await httpClient.post<AdminCopilotCommandEndpoint>(
        API_ENDPOINTS.ai.admin,
        { mode: 'command', prompt: text, messages: nextMessages }
      );

      if (!data.ok || !data.plan) {
        setErrorMessage(data.message ?? 'Could not process command.');
        return;
      }

      setProvider(data.provider ?? null);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.plan!.summary },
      ]);

      const prefill = toModalPrefill(data.plan);
      if (prefill && onOpenPrefilledModal) {
        showToast(data.plan.summary, 'success');
        onOpenPrefilledModal(prefill);
        resetChat();
        setOpen(false);
        return;
      }

      setPlan(data.plan);
    } catch (err) {
      setErrorMessage(
        err instanceof HttpError ? err.message : 'Network error while contacting AI Copilot.'
      );
    } finally {
      setIsThinking(false);
    }
  }

  function confirmPlan() {
    if (
      !plan ||
      plan.action === 'clarify' ||
      plan.action === 'open_species_modal' ||
      plan.action === 'open_category_modal' ||
      plan.action === 'open_batch_modal' ||
      plan.action === 'open_restock_modal'
    ) {
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      let result: { status: string; message?: string } = { status: 'error' };

      if (plan.action === 'launch_batches') {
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
        resetChat();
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
  };
}
