import { createRealtimeClient } from "@neon/realtime/client";

const realtimeUrl = import.meta.env.VITE_NEON_REALTIME_URL as string | undefined;

export const realtimeClient = realtimeUrl
  ? createRealtimeClient({ url: realtimeUrl, logLevel: "error" })
  : null;
