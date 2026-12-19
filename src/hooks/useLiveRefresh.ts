import { useEffect, useId, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Fired by the header Refresh button; every live screen reloads its data when it hears it. */
export const REFRESH_EVENT = "creaverse:refresh";

/**
 * Calls `refresh` whenever a row changes in any of `tables` (Supabase Realtime, RLS applies)
 * or when the user taps the header Refresh button. Bursts of changes are merged into one reload.
 */
export function useLiveRefresh(refresh: () => unknown, tables: string[], enabled = true) {
  const latest = useRef(refresh);
  latest.current = refresh;
  const id = useId();
  const key = tables.join(",");

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void latest.current(), 350);
    };
    let channel = supabase.channel(`live:${id}:${key}`);
    for (const table of key.split(",")) {
      channel = channel.on("postgres_changes", { event: "*", schema: "public", table }, run);
    }
    channel.subscribe();
    window.addEventListener(REFRESH_EVENT, run);
    // Coming back to the tab (or regaining signal) can mean missed changes.
    const onVisible = () => document.visibilityState === "visible" && run();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", run);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(REFRESH_EVENT, run);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", run);
      supabase.removeChannel(channel);
    };
  }, [enabled, id, key]);
}
