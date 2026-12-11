'use client';

import { createCategoryAction } from '../actions/category.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateCategoryForm(onSuccess?: () => void) {
  return useAdminActionForm(createCategoryAction, { onSuccess });
}
