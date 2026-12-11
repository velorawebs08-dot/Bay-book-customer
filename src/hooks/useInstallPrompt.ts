import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_STORAGE_KEY = 'baybook_install_dismissed_until';
const INSTALLED_STORAGE_KEY = 'baybook_pwa_installed';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function readLocalStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore when storage is blocked (e.g. private mode)
  }
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone =
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    return standaloneMedia || iosStandalone;
  } catch {
    return false;
  }
}

function detectIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIOSDevice =
    /iPhone|iPad|iPod/i.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (!isIOSDevice) return false;
  // iOS Safari (exclude third-party iOS browsers that cannot add to home screen directly)
  const isOtherIOSBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return !isOtherIOSBrowser;
}

function isCurrentlyDismissed(): boolean {
  const raw = readLocalStorage(DISMISS_STORAGE_KEY);
  if (!raw) return false;
  const until = Number(raw);
  return !Number.isNaN(until) && until > Date.now();
}

interface InstallStoreState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  isDismissed: boolean;
}

const listeners = new Set<() => void>();
let initialized = false;

const storeState: InstallStoreState = {
  deferredPrompt: null,
  isInstalled:
    typeof window !== 'undefined' && readLocalStorage(INSTALLED_STORAGE_KEY) === '1',
  isStandalone: detectStandalone(),
  isIOS: detectIOSSafari(),
  isDismissed: typeof window !== 'undefined' ? isCurrentlyDismissed() : false,
};

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function ensureGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    storeState.deferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    storeState.isInstalled = true;
    storeState.deferredPrompt = null;
    writeLocalStorage(INSTALLED_STORAGE_KEY, '1');
    notifyListeners();
  });

  try {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const onChange = () => {
      storeState.isStandalone = detectStandalone();
      notifyListeners();
    };
    mediaQuery.addEventListener('change', onChange);
  } catch {
    // Ignore on browsers without MediaQueryList.addEventListener
  }
}

// Start listening immediately when module loads so early beforeinstallprompt events are never missed
ensureGlobalListeners();

export function useInstallPrompt() {
  const [, setVersion] = useState(0);

  useEffect(() => {
    ensureGlobalListeners();
    const forceUpdate = () => setVersion((v) => v + 1);
    listeners.add(forceUpdate);
    return () => {
      listeners.delete(forceUpdate);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = storeState.deferredPrompt;
    if (!promptEvent) return 'unavailable';

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      storeState.deferredPrompt = null;
      if (outcome === 'accepted') {
        storeState.isInstalled = true;
        writeLocalStorage(INSTALLED_STORAGE_KEY, '1');
      }
      notifyListeners();
      return outcome;
    } catch {
      return 'unavailable';
    }
  }, []);

  const dismiss = useCallback(() => {
    storeState.isDismissed = true;
    writeLocalStorage(DISMISS_STORAGE_KEY, String(Date.now() + SEVEN_DAYS_MS));
    notifyListeners();
  }, []);

  const isRunningStandalone = storeState.isStandalone;
  const canPromptNative = Boolean(storeState.deferredPrompt);
  const canShowInstallUI =
    !isRunningStandalone && !storeState.isInstalled && (canPromptNative || storeState.isIOS);
  const showBanner = canShowInstallUI && !storeState.isDismissed;

  return {
    canPromptNative,
    isIOS: storeState.isIOS,
    isStandalone: isRunningStandalone,
    isInstalled: storeState.isInstalled,
    isDismissed: storeState.isDismissed,
    canShowInstallUI,
    showBanner,
    promptInstall,
    dismiss,
  };
}
