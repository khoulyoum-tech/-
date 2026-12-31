import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { isNativeAndroidApp } from './utils/nativeAndroidAdhan.ts';
import './index.css';

// Transparently route relative /api/* requests to the live backend when running inside the Capacitor Android APK
// (where window.location.origin is https://localhost).
const LIVE_BACKEND_ORIGIN = 'https://ais-pre-tgrkjd33giumrer44rsm67-313133823876.europe-west2.run.app';
if (typeof window !== 'undefined' && isNativeAndroidApp()) {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    try {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        return originalFetch(`${LIVE_BACKEND_ORIGIN}${input}`, init);
      }
      if (input instanceof URL && input.origin === window.location.origin && input.pathname.startsWith('/api/')) {
        return originalFetch(`${LIVE_BACKEND_ORIGIN}${input.pathname}${input.search}`, init);
      }
      if (input instanceof Request) {
        const parsed = new URL(input.url);
        if (parsed.origin === window.location.origin && parsed.pathname.startsWith('/api/')) {
          const rewritten = new Request(`${LIVE_BACKEND_ORIGIN}${parsed.pathname}${parsed.search}`, input);
          return originalFetch(rewritten, init);
        }
      }
    } catch {
      // fall through to original fetch
    }
    return originalFetch(input, init);
  };
}

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
