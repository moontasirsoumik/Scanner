const OPENCV_CDN_URL = 'https://docs.opencv.org/4.10.0/opencv.js';

let loadPromise: Promise<void> | null = null;

/** Lazy-load OpenCV.js from CDN. Returns when cv is ready. */
export function loadOpenCV(): Promise<void> {
  if (window.cv && typeof window.cv.imread === 'function') {
    return Promise.resolve();
  }

  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = OPENCV_CDN_URL;
    script.async = true;

    script.onload = () => {
      // OpenCV.js sets window.cv but needs Module.onRuntimeInitialized
      const checkReady = () => {
        if (window.cv && typeof window.cv.imread === 'function') {
          resolve();
        } else {
          setTimeout(checkReady, 50);
        }
      };
      checkReady();
    };

    script.onerror = () => {
      loadPromise = null;
      reject(new Error('Failed to load OpenCV.js'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
