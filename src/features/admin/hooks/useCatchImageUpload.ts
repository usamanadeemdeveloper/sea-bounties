'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const BUCKET = 'catch-images';
const MAX_BYTES = 5 * 1024 * 1024;
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export function useCatchImageUpload(initialUrl = '/images/catch-placeholder.svg') {
  const [imageUrl, setImageUrl] = useState(initialUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const lastUploadedPathRef = useRef<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      setUploadError('Only JPG, PNG, WebP, or AVIF images are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_BYTES) {
      setUploadError('Image must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const filePath = `species/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: '31536000',
          upsert: false,
          contentType: file.type,
        });

      if (error || !data?.path) {
        setUploadError(
          error?.message || 'Upload failed. Ensure you are signed in as Harbor Admin.'
        );
        return;
      }

      // Clean up any earlier unsaved upload from this dialog session
      if (lastUploadedPathRef.current) {
        void supabase.storage.from(BUCKET).remove([lastUploadedPathRef.current]);
      }
      lastUploadedPathRef.current = data.path;

      const { data: publicUrlData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(data.path);

      setImageUrl(publicUrlData.publicUrl);
    } catch {
      setUploadError(
        'Demo mode or network error: connect Supabase in .env.local to upload images.'
      );
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  }

  return {
    imageUrl,
    setImageUrl,
    isUploading,
    uploadError,
    handleFileChange,
  };
}
