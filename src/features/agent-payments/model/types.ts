/**
 * Agent payments domain types.
 *
 * These match the camelCase response shapes of the agent activity, spending
 * limits and deposit approval endpoints. Amounts are decimal strings in USDC
 * so precision is never lost to floating point.
 */

export type PaymentProtocol = "x402" | "mpp";
export type PaymentKind = "property_check" | "hold" | "booking_fee" | "service";
export type PaymentStatus = "settled" | "pending" | "released" | "failed";

export interface AgentWallet {
  address: string;
  network: "stellar:testnet" | "stellar:pubnet";
}

export interface AgentPayment {
  id: string;
  kind: PaymentKind;
  protocol: PaymentProtocol;
  /** Decimal string, USDC. */
  amount: string;
  status: PaymentStatus;
  txHash: string | null;
  apartmentName: string | null;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

export interface AgentBudget {
  spent: string;
  limit: string;
  currency: "USDC";
}

export type ApprovalStatus =
  "pending" | "approved" | "declined" | "expired" | "used";

export interface ApprovalRequest {
  id: string;
  status: ApprovalStatus;
  /**
   * Reservation the deposit belongs to (`reservation_id` in the agent
   * approval API). The approved state links to it so the guest can follow the
   * booking the assistant was allowed to finish.
   */
  reservationId: string;
  apartment: {
    id: string;
    name: string;
    location: string;
    imageUrl: string | null;
  };
  checkIn: string;
  checkOut: string;
  deposit: string;
  remaining: string;
  total: string;
  currency: "USDC";
  expiresAt: string;
  createdAt: string;
}

export interface SpendingLimits {
  maxPerCall: string;
  sessionBudget: string;
  maxDeposit: string;
  currency: "USDC";
}

export interface AgentActivity {
  /** Null when the user has no agent wallet yet. */
  wallet: AgentWallet | null;
  budget: AgentBudget;
  payments: AgentPayment[];
  approvals: ApprovalRequest[];
  /** Cursor for the next page of payments; null when there are no more. */
  nextCursor: string | null;
}

/**
 * Lifecycle of a single approval as far as the screen can observe it
 * locally. The persisted lifecycle stays `ApprovalStatus`; this only tracks
 * the demo interaction.
 */
export type ApprovalPhase = "pending" | "approving" | "approved" | "declined";

/** Steps in the public "Book with your AI assistant" price table. */
export type AgentPriceKind =
  "search" | "property_check" | "hold" | "booking_fee" | "deposit";

export interface AgentPrice {
  kind: AgentPriceKind;
  /** Row label in the public price table. */
  step: string;
  /**
   * USDC decimal string the assistant pays for this step, or `null` when the
   * step has no per-call fee (searching is free, the deposit is priced by the
   * stay). Kept as a string so sub-cent precision survives to the table.
   */
  fee: string | null;
  /** Price-cell text for steps without a `fee` ("Free", "Price of the stay"). */
  priceText?: string;
  /** Who pays for the step, as shown in the table. */
  payer: string;
}
