import { Download, WifiOff } from "lucide-react";
import { promptInstall, usePwa } from "@/lib/pwa";

/** Subtle "Offline ready" badge and an "Install App" button (only when the browser supports it). */
export function PwaStatus() {
  const { offlineReady, canInstall } = usePwa();
  return (
    <>
      {offlineReady && (
        <span
          title="This app and its main pages work without internet"
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground"
        >
          <WifiOff className="h-3 w-3 text-emerald-600" aria-hidden />
          <span className="hidden sm:inline">Offline ready</span>
          <span className="sr-only sm:hidden">Offline ready</span>
        </span>
      )}
      {canInstall && (
        <button
          type="button"
          onClick={() => void promptInstall()}
          aria-label="Install App"
          title="Install App"
          className="press inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:w-auto sm:px-4"
        >
          <Download className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Install App</span>
        </button>
      )}
    </>
  );
}
