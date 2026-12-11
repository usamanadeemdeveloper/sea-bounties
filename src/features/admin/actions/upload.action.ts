'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireAdminSession } from '@/lib/supabase/auth';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export interface UploadCatchImageResult {
  url?: string;
  error?: string;
}

export async function uploadCatchImageAction(
  formData: FormData
): Promise<UploadCatchImageResult> {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return { error: 'Admin authorization required.' };
  }

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Please choose an image file.' };
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return { error: 'Only JPG, PNG, WebP, or AVIF images are allowed.' };
  }

  if (file.size > MAX_BYTES) {
    return { error: 'Image must be smaller than 5 MB.' };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      url: '/images/catch-placeholder.svg',
      error: 'Demo mode: connect Supabase in .env.local to upload to catch-images Storage.',
    };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const fileName = `species/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('catch-images')
    .upload(fileName, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    return { error: 'Upload failed. Ensure the catch-images bucket and admin RLS exist.' };
  }

  const { data: publicUrlData } = supabase.storage
    .from('catch-images')
    .getPublicUrl(fileName);

  return { url: publicUrlData.publicUrl };
}
