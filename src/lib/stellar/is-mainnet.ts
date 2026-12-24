import { clientEnv } from "@/config/env";

/**
 * True only when the app is explicitly configured for Stellar mainnet. Any
 * other value (including an unset variable) is treated as testnet, matching
 * the DemoBanner rule: never assume testnet in a production build.
 */
export function isMainnetNetwork(): boolean {
  return clientEnv.NEXT_PUBLIC_TRUSTLESS_NETWORK === "mainnet";
}
