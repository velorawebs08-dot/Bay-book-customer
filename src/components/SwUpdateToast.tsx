import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

declare global {
  interface Window {
    __baybookWaitingRegistration?: ServiceWorkerRegistration;
  }
}

export function SwUpdateToast() {
  const [waitingRegistration, setWaitingRegistration] =
    useState<ServiceWorkerRegistration | null>(() =>
      typeof window !== 'undefined'
        ? window.__baybookWaitingRegistration ?? null
        : null
    );
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const onWaiting = (event: Event) => {
      const custom = event as CustomEvent<ServiceWorkerRegistration>;
      if (custom.detail) {
        setWaitingRegistration(custom.detail);
      }
    };

    window.addEventListener('baybook-sw-waiting', onWaiting);
    return () => {
      window.removeEventListener('baybook-sw-waiting', onWaiting);
    };
  }, []);

  if (!waitingRegistration) {
    return null;
  }

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    let reloaded = false;
    const triggerReload = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };

    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', triggerReload, {
          once: true,
        });
      }
      if (waitingRegistration.waiting) {
        waitingRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      window.setTimeout(triggerReload, 600);
    } catch {
      triggerReload();
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 pb-safe lg:bottom-6">
      <button
        type="button"
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-text)] px-4 py-2.5 text-xs font-medium text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
      >
        <RefreshCw className={`h-4 w-4 text-[#7C9BFF] ${isRefreshing ? 'animate-spin' : ''}`} />
        <span>New version available. Tap to refresh</span>
      </button>
    </div>
  );
}
