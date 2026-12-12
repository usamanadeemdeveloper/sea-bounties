'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceTranscribeEndpoint } from '@/features/ai/schemas/ai.schema';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { HttpError, httpClient } from '@/lib/api/httpClient';

interface UseVoiceRecorderOptions {
  context: 'admin' | 'support';
  onTranscribed: (transcript: string) => void;
}

function getSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

export function useVoiceRecorder({ context, onTranscribed }: UseVoiceRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => cleanupStream, [cleanupStream]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording || isTranscribing) return;
    setVoiceError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceError('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = getSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        cleanupStream();

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        if (audioBlob.size < 256) {
          setVoiceError('Recording was too short. Please speak and try again.');
          return;
        }

        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append('audio', audioBlob, 'voice.webm');
          formData.append('context', context);

          const data = await httpClient.postForm<VoiceTranscribeEndpoint>(
            API_ENDPOINTS.ai.voice,
            formData
          );

          if (!data.ok || !data.transcript) {
            setVoiceError(data.message ?? 'Could not understand audio.');
            return;
          }

          onTranscribed(data.transcript);
        } catch (err) {
          setVoiceError(
            err instanceof HttpError ? err.message : 'Network error while transcribing voice.'
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      cleanupStream();
      setVoiceError('Microphone permission denied or unavailable.');
    }
  }, [cleanupStream, context, isRecording, isTranscribing, onTranscribed]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      void startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return {
    isRecording,
    isTranscribing,
    voiceError,
    toggleRecording,
  };
}
