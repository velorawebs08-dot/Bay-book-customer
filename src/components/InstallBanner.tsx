import { useState } from 'react';
import { ChevronRight, Download, Smartphone, X } from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

function IOSShareIcon() {
  return (
    <svg
      className="inline-block h-4 w-4 align-[-3px] text-[var(--color-accent)]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m8 7 4-4 4 4" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

export function InstallBanner() {
  const { showBanner, canPromptNative, isIOS, promptInstall, dismiss } =
    useInstallPrompt();

  if (!showBanner) {
    return null;
  }

  return (
    <section
      aria-label="Install BayBook app"
      className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 shadow-xs sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-accent)]">
            <Smartphone className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
              Install BayBook for quick booking
            </h2>
            {canPromptNative ? (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Add BayBook to your home screen for one-tap access and full-screen booking.
              </p>
            ) : isIOS ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Tap the Share icon <IOSShareIcon /> , then choose{' '}
                <span className="font-semibold text-[var(--color-text)]">
                  Add to Home Screen
                </span>
                .
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          className="-mr-1 -mt-1 flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {canPromptNative && (
        <div className="mt-3 sm:pl-[52px]">
          <button
            type="button"
            onClick={() => {
              void promptInstall();
            }}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] sm:w-auto"
          >
            <Download className="h-4 w-4" />
            <span>Install</span>
          </button>
        </div>
      )}
    </section>
  );
}

export function ProfileInstallRow() {
  const { canShowInstallUI, canPromptNative, isIOS, promptInstall } =
    useInstallPrompt();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!canShowInstallUI) {
    return null;
  }

  return (
    <section className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-accent)]">
            <Download className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-bold text-[var(--color-text)]">
              Install app
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Add BayBook to your home screen
            </p>
          </div>
        </div>

        {canPromptNative ? (
          <button
            type="button"
            onClick={() => {
              void promptInstall();
            }}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install</span>
          </button>
        ) : isIOS ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide((v) => !v)}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[var(--color-accent)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] whitespace-nowrap"
          >
            <span>How to install</span>
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform ${showIOSGuide ? 'rotate-90' : ''}`}
            />
          </button>
        ) : null}
      </div>

      {isIOS && showIOSGuide && (
        <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          Tap the Share icon <IOSShareIcon /> , then choose{' '}
          <span className="font-semibold text-[var(--color-text)]">
            Add to Home Screen
          </span>
          .
        </div>
      )}
    </section>
  );
}
