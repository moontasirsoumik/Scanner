import { BrowserRouter, Routes, Route } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import { ToastProvider } from './components/ui/Toast';
import { lazy, Suspense } from 'react';
import { Spinner } from './components/ui/Spinner';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ScanPage = lazy(() => import('./pages/ScanPage').then((m) => ({ default: m.ScanPage })));
const EditPage = lazy(() => import('./pages/EditPage').then((m) => ({ default: m.EditPage })));
const ReviewPage = lazy(() => import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const ExportPage = lazy(() => import('./pages/ExportPage').then((m) => ({ default: m.ExportPage })));

function PageFallback() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <Spinner label="Loading..." />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route
              index
              element={
                <Suspense fallback={<PageFallback />}>
                  <HomePage />
                </Suspense>
              }
            />
            <Route
              path="scan"
              element={
                <Suspense fallback={<PageFallback />}>
                  <ScanPage />
                </Suspense>
              }
            />
            <Route
              path="edit"
              element={
                <Suspense fallback={<PageFallback />}>
                  <EditPage />
                </Suspense>
              }
            />
            <Route
              path="review"
              element={
                <Suspense fallback={<PageFallback />}>
                  <ReviewPage />
                </Suspense>
              }
            />
            <Route
              path="export"
              element={
                <Suspense fallback={<PageFallback />}>
                  <ExportPage />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
