import { useState, useEffect, useRef, useCallback } from 'react';

interface UseCameraOptions {
  facingMode?: 'user' | 'environment';
}

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  error: string | null;
  isReady: boolean;
  capture: () => HTMLCanvasElement | null;
  stop: () => void;
}

/**
 * Hook to manage camera stream lifecycle.
 * Requests rear camera by default. Returns a ref for the video element.
 */
export function useCamera(options: UseCameraOptions = {}): UseCameraReturn {
  const { facingMode = 'environment' } = options;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    let currentStream: MediaStream | null = null;

    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        if (!mounted) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }

        currentStream = mediaStream;
        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play();
          setIsReady(true);
        }
      } catch (err) {
        if (!mounted) return;
        if (err instanceof DOMException) {
          switch (err.name) {
            case 'NotAllowedError':
              setError('Camera access denied. Please allow camera permission.');
              break;
            case 'NotFoundError':
              setError('No camera found on this device.');
              break;
            case 'NotReadableError':
              setError('Camera is in use by another app.');
              break;
            default:
              setError(`Camera error: ${err.message}`);
          }
        } else {
          setError('Failed to access camera.');
        }
      }
    }

    startCamera();

    return () => {
      mounted = false;
      if (currentStream) {
        currentStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [facingMode]);

  const capture = useCallback((): HTMLCanvasElement | null => {
    const video = videoRef.current;
    if (!video || !isReady) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0);
    return canvas;
  }, [isReady]);

  const stop = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
      setIsReady(false);
    }
  }, [stream]);

  return { videoRef, stream, error, isReady, capture, stop };
}
