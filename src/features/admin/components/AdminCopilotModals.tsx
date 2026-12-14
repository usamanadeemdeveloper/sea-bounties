'use client';

import dynamic from 'next/dynamic';
import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  SpeciesInfo,
} from '@/features/catalog/types/catalog.types';
import type { CopilotModalPrefill } from '@/features/ai/types/ai.types';

const CopilotCategoryDialog = dynamic(
  () => import('./CopilotCategoryDialog').then((m) => m.CopilotCategoryDialog),
  { ssr: false },
);

const EditBatchDialog = dynamic(
  () => import('./EditBatchDialog').then((m) => m.EditBatchDialog),
  { ssr: false },
);

const LaunchBatchDialog = dynamic(
  () => import('./LaunchBatchDialog').then((m) => m.LaunchBatchDialog),
  { ssr: false },
);

const SpeciesFormDialog = dynamic(
  () => import('./SpeciesFormDialog').then((m) => m.SpeciesFormDialog),
  { ssr: false },
);

interface AdminCopilotModalsProps {
  copilotPrefill: CopilotModalPrefill | null;
  onClose: () => void;
  categories: CategoryInfo[];
  cutOptions: CutOption[];
  speciesList: SpeciesInfo[];
  restockTargetBatch: CatchBatchItem | null;
}

export function AdminCopilotModals({
  copilotPrefill,
  onClose,
  categories,
  cutOptions,
  speciesList,
  restockTargetBatch,
}: AdminCopilotModalsProps) {
  return (
    <>
      {copilotPrefill?.type === 'species' && (
        <SpeciesFormDialog
          open
          onOpenChange={(open) => !open && onClose()}
          species={null}
          prefill={copilotPrefill.data}
          categories={categories}
          cutOptions={cutOptions}
        />
      )}

      {copilotPrefill?.type === 'category' && (
        <CopilotCategoryDialog
          open
          onOpenChange={(open) => !open && onClose()}
          prefill={copilotPrefill.data}
          sortOrder={categories.length + 1}
        />
      )}

      {copilotPrefill?.type === 'batch' && (
        <LaunchBatchDialog
          open
          hideTrigger
          onOpenChange={(open) => !open && onClose()}
          speciesList={speciesList}
          prefill={copilotPrefill.data}
        />
      )}

      {restockTargetBatch && copilotPrefill?.type === 'restock' && (
        <EditBatchDialog
          batch={restockTargetBatch}
          prefill={copilotPrefill.data}
          onOpenChange={(open) => !open && onClose()}
        />
      )}
    </>
  );
}
