export {};

declare global {
  interface Window {
    cv: import('./opencv').OpenCVModule;
  }
}
