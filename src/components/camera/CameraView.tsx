import { useCallback, useEffect, useState } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { useOpenCV } from '../../hooks/useOpenCV';
import { useEdgeDetection } from '../../hooks/useEdgeDetection';
import { useAutoCapture } from '../../hooks/useAutoCapture';
import { useSettingsStore } from '../../store/settingsStore';
import { useUiStore } from '../../store/uiStore';
import { EdgeOverlay } from './EdgeOverlay';
import { CaptureButton } from './CaptureButton';
import { GalleryButton } from './GalleryButton';
import { canvasToObjectUrl } from '../../lib/utils/imageUtils';
import { Spinner } from '../ui/Spinner';

interface CameraViewProps {
  onCapture: (imageUrl: string) => void;
}

/**
 * Full-screen camera preview with edge detection overlay and capture controls.
 * Always uses dark chrome regardless of system color scheme.
 */
export function CameraView({ onCapture }: CameraViewProps) {
  const { videoRef, error: cameraError, isReady } = useCamera();
  const { isLoaded: isOpenCVReady, isLoading: isOpenCVLoading, load: loadCV } = useOpenCV();
  const autoCapture = useSettingsStore((s) => s.autoCapture);
  const triggerFlash = useUiStore((s) => s.triggerFlash);
  const showFlash = useUiStore((s) => s.showFlash);
  const [videoDimensions, setVideoDimensions] = useState({ width: 1920, height: 1080 });

  // Start loading OpenCV when camera is ready
  useEffect(() => {
    if (isReady && !isOpenCVReady) {
      loadCV();
    }
  }, [isReady, isOpenCVReady, loadCV]);

  // Track video dimensions for overlay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const updateDimensions = () => {
      if (video.videoWidth && video.videoHeight) {
        setVideoDimensions({ width: video.videoWidth, height: video.videoHeight });
      }
    };
    video.addEventListener('loadedmetadata', updateDimensions);
    updateDimensions();
    return () => video.removeEventListener('loadedmetadata', updateDimensions);
  }, [videoRef]);

  const { corners, status } = useEdgeDetection({
    videoRef,
    isActive: isReady && isOpenCVReady,
    isOpenCVReady,
  });

  const handleCapture = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    triggerFlash();
    const url = await canvasToObjectUrl(canvas);
    onCapture(url);
  }, [videoRef, triggerFlash, onCapture]);

  useAutoCapture({
    status,
    corners,
    enabled: autoCapture && isOpenCVReady,
    onCapture: handleCapture,
  });

  const handleGalleryImport = useCallback(
    async (file: File) => {
      const url = URL.createObjectURL(file);
      onCapture(url);
    },
    [onCapture],
  );

  if (cameraError) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-surface-root">
        <div className="text-center space-y-3">
          <p className="text-text-primary text-lg">{cameraError}</p>
          <GalleryButton onImageSelected={handleGalleryImport} />
          <p className="text-text-tertiary text-sm">Or import an image from your gallery</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-black relative overflow-hidden">
      {/* Camera preview */}
      <div className="flex-1 relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Edge detection overlay */}
        <EdgeOverlay
          corners={corners}
          status={status}
          width={videoDimensions.width}
          height={videoDimensions.height}
        />

        {/* Capture flash */}
        {showFlash && (
          <div className="absolute inset-0 bg-white animate-capture-flash pointer-events-none" />
        )}

        {/* OpenCV loading indicator */}
        {isOpenCVLoading && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <div className="bg-surface-overlay/80 backdrop-blur-xl px-4 py-2 rounded-lg">
              <Spinner label="Loading scanner..." size={16} />
            </div>
          </div>
        )}
      </div>

      {/* Bottom controls — always dark */}
      <div className="bg-surface-root/95 backdrop-blur-xl border-t border-border-subtle pb-safe">
        <div className="flex items-center justify-around py-4 px-6">
          <GalleryButton onImageSelected={handleGalleryImport} />
          <CaptureButton
            onCapture={handleCapture}
            status={status}
            disabled={!isReady}
          />
          {/* Spacer for symmetry */}
          <div className="w-11" />
        </div>
      </div>
    </div>
  );
}
