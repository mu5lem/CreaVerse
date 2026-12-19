import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { REFRESH_EVENT } from "@/hooks/useLiveRefresh";

/** Manual fallback if a live update ever does not arrive: reloads the account and the open screen. */
export function RefreshButton({ className }: { className?: string }) {
  const { refreshProfile } = useAuth();
  const [spinning, setSpinning] = useState(false);

  const refresh = () => {
    setSpinning(true);
    void refreshProfile();
    window.dispatchEvent(new Event(REFRESH_EVENT));
    window.setTimeout(() => setSpinning(false), 900);
  };

  return (
    <button
      type="button"
      onClick={refresh}
      aria-label="Refresh"
      title="Refresh"
      className={className}
    >
      <RefreshCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
    </button>
  );
}
