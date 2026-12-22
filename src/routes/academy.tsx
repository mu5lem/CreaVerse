import { createFileRoute, redirect } from "@tanstack/react-router";

// Academy now lives inside Outreach, in the Learn tab. Old links and bookmarks still work.
export const Route = createFileRoute("/academy")({
  beforeLoad: () => {
    throw redirect({ to: "/outreach", search: { tab: "learn", q: "" }, replace: true });
  },
});
