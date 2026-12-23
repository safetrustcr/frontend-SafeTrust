import type {
  AgentActivity,
  AgentBudget,
  AgentPayment,
  AgentPrice,
  AgentPriceKind,
  AgentWallet,
  ApprovalRequest,
  SpendingLimits,
} from "../model/types";
import { sumUsdc } from "../model/format";

const MINUTE_MS = 60_000;
const now = Date.now();
const isoAt = (offsetMinutes: number) =>
  new Date(now + offsetMinutes * MINUTE_MS).toISOString();

export const DEMO_AGENT_WALLET: AgentWallet = {
  address: "GB5Z7CE4Z6PERXJQQ5HNVQ3TP3ZGLP6SEI3QE3KHFNWZDHC5VWKVZX7X",
  network: "stellar:testnet",
};

export const DEMO_AGENT_BUDGET: AgentBudget = {
  spent: "0.12",
  limit: "0.15",
  currency: "USDC",
};

const VILLA_ARENAL_VISTA = "Villa Arenal Vista";

export const DEMO_AGENT_PAYMENTS: AgentPayment[] = [
  {
    id: "demo-payment-1",
    kind: "property_check",
    protocol: "x402",
    amount: "0.005",
    status: "settled",
    txHash: "424076230de7b79f5532d821ccd0c75f20090bcc4b6ccd100d3326648c1775ac",
    apartmentName: VILLA_ARENAL_VISTA,
    createdAt: isoAt(-42),
  },
  {
    id: "demo-payment-2",
    kind: "property_check",
    protocol: "x402",
    amount: "0.005",
    status: "pending",
    txHash: null,
    apartmentName: VILLA_ARENAL_VISTA,
    createdAt: isoAt(-20),
  },
  {
    id: "demo-payment-3",
    kind: "hold",
    protocol: "mpp",
    amount: "0.01",
    status: "released",
    txHash: "269faa354741046e0b2bfe6578c557ca05a5edb7825a1f0e75e5862f85e9bac5",
    apartmentName: VILLA_ARENAL_VISTA,
    createdAt: isoAt(-18),
  },
  {
    id: "demo-payment-4",
    kind: "booking_fee",
    protocol: "x402",
    amount: "0.10",
    status: "settled",
    txHash: "88f0a9dcc162b2caed175cc59c3183f193f0bd1c17850218a5b2157da9a0e922",
    apartmentName: VILLA_ARENAL_VISTA,
    createdAt: isoAt(-15),
  },
  {
    id: "demo-payment-5",
    kind: "property_check",
    protocol: "x402",
    amount: "0.005",
    status: "failed",
    txHash: null,
    apartmentName: VILLA_ARENAL_VISTA,
    createdAt: isoAt(-60),
  },
];

const villaArenalVista = {
  id: "demo-apartment-villa-arenal-vista",
  name: VILLA_ARENAL_VISTA,
  location: "La Fortuna, Alajuela",
  imageUrl: "/img/hotel/hotel1.jpg",
};

/**
 * Reservation the demo approvals belong to. The approved state links to its
 * booking page (`/dashboard/escrow/[id]`), the same route the escrow table
 * sends a guest to.
 */
const DEMO_RESERVATION_ID = "res-817";

const CHECK_IN = "2027-01-14T15:00:00Z";
const CHECK_OUT = "2027-01-17T11:00:00Z";

export const DEMO_APPROVAL_REQUESTS: ApprovalRequest[] = [
  {
    id: "demo-approval-pending",
    status: "pending",
    reservationId: DEMO_RESERVATION_ID,
    apartment: villaArenalVista,
    checkIn: CHECK_IN,
    checkOut: CHECK_OUT,
    deposit: "45.00",
    remaining: "105.00",
    total: "150.00",
    currency: "USDC",
    expiresAt: isoAt(15),
    createdAt: isoAt(0),
  },
  {
    id: "demo-approval-approved",
    status: "approved",
    reservationId: DEMO_RESERVATION_ID,
    apartment: villaArenalVista,
    checkIn: CHECK_IN,
    checkOut: CHECK_OUT,
    deposit: "45.00",
    remaining: "105.00",
    total: "150.00",
    currency: "USDC",
    expiresAt: isoAt(-120),
    createdAt: isoAt(-150),
  },
  {
    id: "demo-approval-expired",
    status: "expired",
    reservationId: DEMO_RESERVATION_ID,
    apartment: villaArenalVista,
    checkIn: CHECK_IN,
    checkOut: CHECK_OUT,
    deposit: "45.00",
    remaining: "105.00",
    total: "150.00",
    currency: "USDC",
    expiresAt: isoAt(-5),
    createdAt: isoAt(-20),
  },
];

export const DEMO_SPENDING_LIMITS: SpendingLimits = {
  maxPerCall: "0.10",
  sessionBudget: "0.15",
  maxDeposit: "200.00",
  currency: "USDC",
};

/**
 * Price table for the public "Book with your AI assistant" page. The fee
 * amounts live here only: the table and the worked example both read them, so
 * the backend price config changes in one place.
 */
export const AGENT_PRICES: AgentPrice[] = [
  {
    kind: "search",
    step: "Search stays",
    fee: null,
    priceText: "Free",
    payer: "–",
  },
  {
    kind: "property_check",
    step: "Check a property",
    fee: "0.005",
    payer: "Assistant",
  },
  {
    kind: "hold",
    step: "Hold a room (15 minutes)",
    fee: "0.01",
    payer: "Assistant",
  },
  {
    kind: "booking_fee",
    step: "Booking fee",
    fee: "0.10",
    payer: "Assistant",
  },
  {
    kind: "deposit",
    step: "Deposit",
    fee: null,
    priceText: "Price of the stay",
    payer: "You, into escrow",
  },
];

/** Availability checks the worked example runs before it holds the room. */
export const AGENT_EXAMPLE_CHECKS = 2;

/**
 * The USDC fee `AGENT_PRICES` lists for `kind`. Throws when the step has no
 * per-call fee (searching is free, the deposit is priced by the stay).
 */
export function getAgentPriceFee(kind: AgentPriceKind): string {
  const price = AGENT_PRICES.find((row) => row.kind === kind);
  if (!price?.fee) throw new Error(`No agent fee configured for "${kind}"`);
  return price.fee;
}

/**
 * Total the worked example pays (its checks, the hold and the booking fee),
 * derived from `AGENT_PRICES` so the fee amounts stay in one place.
 */
export function getAgentExampleTotalUsdc(): string {
  return sumUsdc([
    ...Array<string>(AGENT_EXAMPLE_CHECKS).fill(
      getAgentPriceFee("property_check"),
    ),
    getAgentPriceFee("hold"),
    getAgentPriceFee("booking_fee"),
  ]);
}

export const DEMO_AGENT_ACTIVITY: AgentActivity = {
  wallet: DEMO_AGENT_WALLET,
  budget: DEMO_AGENT_BUDGET,
  payments: DEMO_AGENT_PAYMENTS,
  approvals: DEMO_APPROVAL_REQUESTS,
  nextCursor: null,
};

/** Demo approval the screen opens on: still inside its window. */
export const DEMO_APPROVAL_ID = "demo-approval-pending";

/** Demo approval whose window has already closed. */
export const DEMO_EXPIRED_APPROVAL_ID = "demo-approval-expired";

/**
 * Minutes of window a pending demo approval gets. This module is evaluated
 * once per server process, so an expiry baked into the fixture at module load
 * would be stale by the time a request renders. The pending deadline is
 * therefore derived on every lookup instead of being frozen at import.
 */
const DEMO_APPROVAL_WINDOW_MINUTES = 15;

const DEMO_APPROVALS_BY_ID: ReadonlyMap<string, ApprovalRequest> = new Map(
  DEMO_APPROVAL_REQUESTS.map((request) => [request.id, request]),
);

/**
 * Route ids the PR documents (`/dashboard/agent/approvals/approval-817` and
 * `approval-817-expired`) mapped onto the fixtures above. A `Map` keeps the
 * alias lookup off the prototype chain for the same reason as the one below.
 */
const DEMO_ROUTE_ALIASES: ReadonlyMap<string, string> = new Map([
  ["approval-817", DEMO_APPROVAL_ID],
  ["approval-817-expired", DEMO_EXPIRED_APPROVAL_ID],
]);

/**
 * Returns the demo approval for `id`, or `null` when the id is unknown so the
 * route can render its 404 instead of inventing a request.
 *
 * The lookup goes through a `Map`, so ids that only exist on
 * `Object.prototype` (`__proto__`, `constructor`, `toString`) miss instead of
 * resolving to an inherited value and rendering a request that does not
 * exist.
 */
export function getDemoApprovalRequest(id: string): ApprovalRequest | null {
  const request = DEMO_APPROVALS_BY_ID.get(DEMO_ROUTE_ALIASES.get(id) ?? id);
  if (!request) return null;
  if (request.status !== "pending") return request;
  // Live deadline: the window starts now, not when this module loaded, so a
  // long-running server still hands out a pending request that can be
  // approved. `isoAt` would reuse the module-load clock and be stale.
  const expiresAt = new Date(
    Date.now() + DEMO_APPROVAL_WINDOW_MINUTES * 60_000,
  ).toISOString();
  return { ...request, expiresAt };
}
