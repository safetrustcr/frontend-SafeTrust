"use client";

import type React from "react";
import { parseISO, startOfDay } from "date-fns";
import { useWallet } from "@/hooks/useWallet";
import { WalletConnectionCancelledError } from "@/lib/stellar/wallet-kit";
import { toast } from "sonner";
import type { BookingDetails } from "@/features/escrow";
import { BookingEscrowCheckout } from "@/features/escrow";

interface ReservationSummaryProps {
  /** From `?bookingId=`: the escrow engagementId. Paying requires one. */
  bookingId: string;
  booking: BookingDetails;
}

/**
 * Payment summary for an existing booking. Uses the same booking escrow flow
 * as the room page, keyed by bookingId, so a booking paid on /room is
 * recognised here (reconcile) instead of being deployed a second time.
 */
const ReservationSummary: React.FC<ReservationSummaryProps> = ({
  bookingId,
  booking,
}) => {
  const { address, connect } = useWallet();
  // The dates come from the URL, so check them here like the date pickers do.
  const blockedReason =
    parseISO(booking.checkIn) < startOfDay(new Date())
      ? "Check-in date cannot be in the past"
      : null;
  const handleConnect = () => {
    void connect().catch((error: unknown) => {
      if (!(error instanceof WalletConnectionCancelledError))
        toast.error(
          error instanceof Error ? error.message : "Unable to connect wallet",
        );
    });
  };

  return (
    <div className="bg-card rounded-lg shadow-sm p-6 space-y-6">
      <h2 className="text-2xl font-bold text-foreground">
        Reservation Summary
      </h2>

      <div className="h-px bg-border w-full my-4" />

      {bookingId ? (
        <BookingEscrowCheckout
          bookingId={bookingId}
          booking={booking}
          blockedReason={blockedReason}
          guestAddress={address}
          onConnectWallet={() => void handleConnect()}
          showBreakdown
        />
      ) : (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          This page needs a booking reference. Start your booking from the room
          page to pay with escrow.
        </p>
      )}
    </div>
  );
};

export default ReservationSummary;
