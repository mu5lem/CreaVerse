import { useEffect, useId, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Fired by the header Refresh button; every live screen reloads its data when it hears it. */
export const REFRESH_EVENT = "creaverse:refresh";

/**
 * Calls `refresh` whenever a row changes in any of `tables` (Supabase Realtime, RLS applies)
 * or when the user taps the header Refresh button. Bursts of changes are merged into one reload.
 *
 * An entry can narrow a busy table to the rows that matter to this person, written as
 * `"table:column=eq.value"` (for example `"submissions:student_id=eq.<id>"`). The server then
 * checks and sends far fewer changes, which keeps Realtime light with thousands of people online.
 * Note: Supabase does not deliver DELETE events for filtered tables.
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
    for (const entry of key.split(",")) {
      const colon = entry.indexOf(":");
      const table = colon === -1 ? entry : entry.slice(0, colon);
      const filter = colon === -1 ? undefined : entry.slice(colon + 1);
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table, ...(filter ? { filter } : {}) },
        run,
      );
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
