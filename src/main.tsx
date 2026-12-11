import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { SwUpdateToast } from './components/SwUpdateToast.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <SwUpdateToast />
  </>
);

function notifyWaitingServiceWorker(registration: ServiceWorkerRegistration) {
  window.__baybookWaitingRegistration = registration;
  window.dispatchEvent(
    new CustomEvent('baybook-sw-waiting', { detail: registration })
  );
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });

      if (registration.waiting) {
        notifyWaitingServiceWorker(registration);
      }

      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (
            installing.state === 'installed' &&
            navigator.serviceWorker.controller
          ) {
            notifyWaitingServiceWorker(registration);
          }
        });
      });
    } catch {
      // Ignore service worker registration failures in restricted environments
    }
  });
}
