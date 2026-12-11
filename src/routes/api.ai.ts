import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

// Online AI Mentor gateway. GET reports whether online mode is configured (no secrets);
// POST answers a chat message (streamed) or generates a quiz, with per-person limits.
export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      GET: async () => (await import("@/lib/ai-gateway.server")).handleStatus(),
      POST: async ({ request }) => (await import("@/lib/ai-gateway.server")).handleAi(request),
    },
  },
});
