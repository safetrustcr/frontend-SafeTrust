export type PaymentStatus = "settled" | "pending" | "released" | "failed";
export type PaymentProtocol = "x402" | "MPP";

export interface PaidCall {
  id: string;
  date: string;
  kind: string;
  stay: string;
  protocol: PaymentProtocol;
  amount: number;
  status: PaymentStatus;
  transactionHash: string;
}

export const demoPaidCalls: PaidCall[] = [
  {
    id: "call-001",
    date: "Dec 16, 2026",
    kind: "Property check",
    stay: "Casa Sol · 3 nights",
    protocol: "x402",
    amount: 0.05,
    status: "settled",
    transactionHash:
      "a1b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef",
  },
  {
    id: "call-002",
    date: "Dec 15, 2026",
    kind: "Availability search",
    stay: "Ocean View · 2 nights",
    protocol: "MPP",
    amount: 0.04,
    status: "pending",
    transactionHash:
      "b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef1a",
  },
  {
    id: "call-003",
    date: "Dec 14, 2026",
    kind: "Booking details",
    stay: "Casa Verde · 5 nights",
    protocol: "x402",
    amount: 0.03,
    status: "released",
    transactionHash:
      "c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef1ab2",
  },
  {
    id: "call-004",
    date: "Dec 13, 2026",
    kind: "Price estimate",
    stay: "City Loft · 1 night",
    protocol: "MPP",
    amount: 0.02,
    status: "failed",
    transactionHash:
      "d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef1ab2c3",
  },
];
