import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface PwaState {
  /** Service worker is active, so the app shell and main pages work offline. */
  offlineReady: boolean;
  /** The browser offered an install prompt we can trigger. */
  canInstall: boolean;
  /** Running as an installed app already. */
  installed: boolean;
}

let state: PwaState = { offlineReady: false, canInstall: false, installed: false };
let installEvent: BeforeInstallPromptEvent | null = null;
let started = false;
const listeners = new Set<() => void>();
function set(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export function usePwa(): PwaState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

/** Register the service worker (auto-updating) and track install / offline-ready state. */
export function initPwa() {
  if (typeof window === "undefined" || started) return;
  started = true;

  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) set({ installed: true });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // keep it so our own button can trigger it
    installEvent = e as BeforeInstallPromptEvent;
    set({ canInstall: true });
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    set({ canInstall: false, installed: true });
  });

  if (!("serviceWorker" in navigator)) return;
  // `ready` resolves once a worker is active, i.e. after the app shell was pre-cached.
  navigator.serviceWorker.ready.then(() => set({ offlineReady: true })).catch(() => {});
  import("virtual:pwa-register")
    .then(async ({ registerSW }) => {
      const { isOfflineAiBusy } = await import("@/lib/offline-ai");
      registerSW({
        immediate: true,
        // A new version is ready. Never reload the page while the offline model is downloading
        // or starting (that would cancel it); wait until it is idle.
        onNeedReload: () => {
          const tryReload = () => {
            if (isOfflineAiBusy()) setTimeout(tryReload, 5000);
            else window.location.reload();
          };
          tryReload();
        },
      });
    })
    .catch((err) => console.warn("Offline support unavailable", err));
}

export async function promptInstall() {
  if (!installEvent) return;
  const ev = installEvent;
  installEvent = null;
  set({ canInstall: false });
  await ev.prompt();
  await ev.userChoice.catch(() => {});
}
