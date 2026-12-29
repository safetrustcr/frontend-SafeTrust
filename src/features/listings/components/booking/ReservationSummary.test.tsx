import { render } from "@testing-library/react";
import type { BookingDetails } from "@/features/escrow";
import ReservationSummary from "./ReservationSummary";

const mockCheckout = jest.fn((_props: unknown) => null);
jest.mock("@/features/escrow", () => ({
  BookingEscrowCheckout: (props: unknown) => mockCheckout(props),
}));
jest.mock("@/hooks/useWallet", () => ({
  useWallet: () => ({ address: "", connect: jest.fn() }),
}));
jest.mock("@/lib/stellar/wallet-kit", () => ({
  WalletConnectionCancelledError: class extends Error {},
}));

const renderWith = (checkIn: string, checkOut: string) =>
  render(
    <ReservationSummary
      bookingId="booking-1"
      booking={{ checkIn, checkOut } as BookingDetails}
    />,
  );

describe("ReservationSummary", () => {
  beforeEach(() => {
    mockCheckout.mockClear();
    jest.useFakeTimers({ now: new Date(2026, 5, 10, 15) });
  });
  afterEach(() => jest.useRealTimers());

  it("blocks paying for a stay that starts in the past", () => {
    renderWith("2026-06-09", "2026-06-12");
    expect(mockCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        blockedReason: "Check-in date cannot be in the past",
      }),
    );
  });

  it("allows a stay that starts today", () => {
    renderWith("2026-06-10", "2026-06-12");
    expect(mockCheckout).toHaveBeenCalledWith(
      expect.objectContaining({ blockedReason: null }),
    );
  });
});
