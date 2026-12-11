'use client';

import { useState, type ChangeEvent } from 'react';
import { uploadCatchImageAction } from '../actions/upload.action';

export function useCatchImageUpload(initialUrl = '/images/catch-placeholder.svg') {
  const [imageUrl, setImageUrl] = useState(initialUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const payload = new FormData();
    payload.append('file', file);

    const result = await uploadCatchImageAction(payload);
    if (result.url) {
      setImageUrl(result.url);
    }
    if (result.error) {
      setUploadError(result.error);
    }

    setIsUploading(false);
  }

  return {
    imageUrl,
    setImageUrl,
    isUploading,
    uploadError,
    handleFileChange,
  };
}
