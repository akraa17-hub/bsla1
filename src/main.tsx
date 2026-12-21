import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import {shouldRegisterServiceWorker} from './platform/platformAdapter.ts';
import './index.css';

// Register service worker only on Web/PWA; native Android APKs serve bundled local assets
if (shouldRegisterServiceWorker()) {
  registerSW({
    immediate: true,
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
