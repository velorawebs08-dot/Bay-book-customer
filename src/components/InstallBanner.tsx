import { Download } from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

export function InstallBanner() {
  const { isStandalone, isInstalled, canPromptNative, isIOS, promptInstall } =
    useInstallPrompt();

  if (isStandalone || isInstalled) {
    return null;
  }

  if (canPromptNative) {
    return (
      <button
        type="button"
        onClick={() => {
          void promptInstall();
        }}
        className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-secondary)]">
        Tap Share, then Add to Home Screen
      </p>
    );
  }

  return null;
}
