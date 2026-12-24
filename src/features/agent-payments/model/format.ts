import type { AgentWallet } from "./types";

const DECIMAL_AMOUNT = /^([+-]?)(\d*)(?:\.(\d*))?$/;

/**
 * Formats a USDC decimal string for display without losing precision.
 *
 * Always shows at least two decimals, keeps meaningful fractional digits
 * (for example "0.005" stays "0.005 USDC") and never routes the amount through
 * a binary float, so sub-cent values are not rounded by `toFixed(2)`.
 */
export function formatUsdc(amount: string): string {
  const match = DECIMAL_AMOUNT.exec(amount.trim());
  const wholeDigits = match?.[2] ?? "";
  const fractionDigits = match?.[3] ?? "";

  if (!match || (wholeDigits === "" && fractionDigits === "")) {
    throw new RangeError(`Invalid USDC amount: ${amount}`);
  }

  const whole = (wholeDigits || "0").replace(/^0+(?=\d)/, "");
  const significantFraction = fractionDigits.replace(/0+$/, "");
  const decimals = significantFraction.padEnd(2, "0");
  const isZero = whole === "0" && /^0*$/.test(decimals);
  const sign = match[1] === "-" && !isZero ? "-" : "";

  return `${sign}${whole}.${decimals} USDC`;
}

/** USDC has 7 decimals on Stellar; sums go through these integer units. */
const USDC_SCALE = 10_000_000;

/** Decimal USDC string -> integer units (1e-7). Throws on malformed input. */
function toUsdcUnits(amount: string): number {
  const match = DECIMAL_AMOUNT.exec(amount.trim());
  const wholeDigits = match?.[2] ?? "";
  const fractionDigits = match?.[3] ?? "";

  if (!match || (wholeDigits === "" && fractionDigits === "")) {
    throw new RangeError(`Invalid USDC amount: ${amount}`);
  }

  return (
    Number(wholeDigits || "0") * USDC_SCALE +
    Number(fractionDigits.padEnd(7, "0"))
  );
}

/**
 * Sums USDC decimal strings through integer units so sub-cent amounts add
 * exactly (no binary-float drift), and returns a decimal string in its
 * shortest form (e.g. "0.005" + "0.005" + "0.01" + "0.10" -> "0.12").
 */
export function sumUsdc(amounts: string[]): string {
  const totalUnits = amounts.reduce(
    (sum, amount) => sum + toUsdcUnits(amount),
    0,
  );
  const whole = Math.floor(totalUnits / USDC_SCALE);
  const fraction = String(totalUnits % USDC_SCALE)
    .padStart(7, "0")
    .replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

const STELLAR_EXPERT_NETWORKS: Record<AgentWallet["network"], string> = {
  "stellar:testnet": "testnet",
  "stellar:pubnet": "public",
};

/** Public Stellar Expert transaction URL for the wallet's network. */
export function stellarExpertTxUrl(
  hash: string,
  network: AgentWallet["network"],
): string {
  return `https://stellar.expert/explorer/${STELLAR_EXPERT_NETWORKS[network]}/tx/${hash}`;
}

/** Shortens a Stellar address for compact UI while keeping both ends. */
export function shortAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
