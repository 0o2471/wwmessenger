import { createAuthClient } from "@neon/auth";
import { BetterAuthVanillaAdapter } from "@neon/auth/vanilla";

const neonAuthUrl = import.meta.env.VITE_NEON_AUTH_BASE_URL as string | undefined;

export const neonAuth = neonAuthUrl
  ? createAuthClient(neonAuthUrl, {
      adapter: BetterAuthVanillaAdapter(),
    })
  : null;
