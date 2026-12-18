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

export type ApprovalStatus = "pending" | "approved" | "declined" | "expired";

export interface ApprovalRequest {
  id: string;
  status: ApprovalStatus;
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
  wallet: AgentWallet;
  budget: AgentBudget;
  payments: AgentPayment[];
  approvals: ApprovalRequest[];
}
