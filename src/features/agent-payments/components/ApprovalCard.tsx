"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import {
  computeBookingPrice,
  HowFeesWorkPopover,
  type BookingPriceBreakdown,
} from "@/features/escrow";
import { cn } from "@/lib/utils";
import { formatUsdc, shortAddress } from "../model/format";
import type { ApprovalPhase, ApprovalRequest } from "../model/types";

export interface ApprovalCardProps {
  request: ApprovalRequest;
  phase: ApprovalPhase;
  /** "14:32" while the window is open, "Expired" once it closed. */
  countdownLabel: string;
  isExpired: boolean;
  /** Stellar account the assistant would pay from, truncated for display. */
  payerWallet: string;
  onApprove: () => void;
  onDecline: () => void;
  /** Focus returns here after the decline dialog closes. */
  declineButtonRef?: React.RefObject<HTMLButtonElement | null>;
  /** Focus lands here when a replay puts the card back in its first frame. */
  approveButtonRef?: React.RefObject<HTMLButtonElement | null>;
  /**
   * Focus target for the settling message. Confirming a decline unmounts the
   * Decline button, so focus has to move somewhere that still exists.
   */
  settledRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const FALLBACK_IMAGE = "/img/hotel/hotel1.jpg";
const DAY_MS = 86_400_000;

/**
 * Formats an ISO date or timestamp as "Jan 14" without depending on the
 * runtime locale.
 */
export function formatStayDate(isoDate: string): string {
  const [datePart = ""] = isoDate.split("T");
  const [, month, day] = datePart.split("-");
  const monthLabel = MONTHS[Number(month) - 1] ?? month;
  return `${monthLabel} ${Number(day)}`;
}

/** Whole nights between two ISO timestamps; 0 when either date is unreadable. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = Date.parse(checkIn);
  const end = Date.parse(checkOut);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / DAY_MS));
}

/**
 * Price breakdown for the `HowFeesWorkPopover` next to the escrow line.
 *
 * Only the deposit is escrowed now, so the popover is built from the deposit
 * the guest is approving here, not from the full stay total: the remaining
 * balance is charged later and must not read as already locked in escrow.
 */
function approvalPriceBreakdown(
  request: ApprovalRequest,
  nights: number,
): BookingPriceBreakdown {
  const escrowed = Number(request.deposit);
  const safeTotal = Number.isFinite(escrowed) && escrowed > 0 ? escrowed : 0;
  const safeNights = nights > 0 ? nights : 1;

  return computeBookingPrice({
    nightlyRate: safeTotal / safeNights,
    nights: safeNights,
    guests: 1,
    subtotalOverride: safeTotal,
    taxRate: 0,
    feeOption: "host",
  });
}

export function ApprovalCard({
  request,
  phase,
  countdownLabel,
  isExpired,
  payerWallet,
  onApprove,
  onDecline,
  declineButtonRef,
  approveButtonRef,
  settledRef,
  className,
}: ApprovalCardProps) {
  const { apartment } = request;
  const isPending = phase === "pending";
  const isApproving = phase === "approving";
  const nights = nightsBetween(request.checkIn, request.checkOut);
  const deposit = formatUsdc(request.deposit);
  const price = approvalPriceBreakdown(request, nights);
  const heading =
    phase === "approved"
      ? "Deposit approved"
      : phase === "declined"
        ? "Request declined"
        : isExpired
          ? "This request expired"
          : `Your assistant wants to reserve ${apartment.name}`;

  return (
    <section
      aria-labelledby="approval-heading"
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-6">
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-40">
          <Image
            src={apartment.imageUrl ?? FALLBACK_IMAGE}
            alt=""
            fill
            sizes="(min-width: 640px) 10rem, 100vw"
            className="object-cover"
            priority={false}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="approval-heading"
              className="text-lg font-semibold tracking-tight"
            >
              {heading}
            </h2>
            <DemoBadge />
          </div>

          <div>
            <p className="font-medium text-foreground">{apartment.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {apartment.location}
            </p>
          </div>

          <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <div className="flex items-center gap-1.5">
              <CalendarDays
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <dt className="sr-only">Dates</dt>
              <dd>
                {formatStayDate(request.checkIn)} to{" "}
                {formatStayDate(request.checkOut)}
                {nights > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    ({nights} {nights === 1 ? "night" : "nights"})
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-border bg-muted/40 p-4 sm:p-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted-foreground">Deposit now</dt>
            <dd className="mt-0.5 text-base font-semibold text-foreground">
              {deposit}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Remaining</dt>
            <dd className="mt-0.5 text-sm">{formatUsdc(request.remaining)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Total stay</dt>
            <dd className="mt-0.5 text-sm">{formatUsdc(request.total)}</dd>
          </div>
        </dl>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            The deposit goes into escrow. The host gets it after the stay is
            approved.
          </p>
          <HowFeesWorkPopover
            price={price}
            triggerText="How fees work"
            triggerClassName="min-h-11 px-1"
          />
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          Your assistant would pay {deposit} from {shortAddress(payerWallet)} to
          hold the reservation. Nothing else moves without you.
        </p>
      </div>

      <div className="space-y-3 p-4 pt-0 sm:p-6 sm:pt-0">
        {isPending && (
          <p
            className={cn(
              "flex items-center gap-1.5 text-xs",
              isExpired ? "text-destructive" : "text-muted-foreground",
            )}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {isExpired
              ? "The window closed before this was approved. Ask your assistant for a new request."
              : countdownLabel
                ? `Expires in ${countdownLabel}`
                : "Checking the time left"}
          </p>
        )}

        {isPending && (
          <div className="flex flex-col gap-2 sm:flex-row-reverse sm:justify-start">
            <Button
              ref={approveButtonRef}
              type="button"
              className="h-11 w-full sm:w-auto sm:min-w-40"
              onClick={onApprove}
              disabled={isExpired || isApproving}
              aria-describedby={isExpired ? "approval-expired-note" : undefined}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Approve deposit
            </Button>
            <Button
              ref={declineButtonRef}
              type="button"
              variant="outline"
              className="h-11 w-full sm:w-auto"
              onClick={onDecline}
              disabled={isApproving}
            >
              Decline
            </Button>
          </div>
        )}

        {/* tabIndex -1: focus lands here programmatically after Approve or
            Decline, so the outcome is announced and not silently swapped in. */}
        {phase === "approved" && (
          <div
            ref={settledRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-medium text-foreground">
                Deposit approved. Your assistant can finish the booking.
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {deposit} was approved for {apartment.name}. Demo only: no funds
                moved and nothing was saved.
              </p>
              <Link
                href={`/dashboard/escrow/${encodeURIComponent(request.reservationId)}`}
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary underline underline-offset-4"
              >
                Go to the booking
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {phase === "declined" && (
          <div
            ref={settledRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-medium text-foreground">
                You declined. Your assistant will not book this stay.
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Demo only: your assistant was told not to pay, the hold is
                released and nothing was charged.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
