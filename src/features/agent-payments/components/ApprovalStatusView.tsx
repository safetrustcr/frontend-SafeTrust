"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApprovalCard } from "./ApprovalCard";
import { DeclineDialog } from "./DeclineDialog";
import { useApprovalDemo } from "../hooks/useApprovalDemo";
import type { ApprovalRequest } from "../model/types";

export interface ApprovalStatusViewProps {
  request: ApprovalRequest;
  /** Wallet the demo says the deposit would come from. */
  payerWallet: string;
  className?: string;
}

/**
 * The interactive half of the approval screen: state machine, countdown,
 * waiting state and the decline confirmation. The route stays a server
 * component and hands the resolved request to this view.
 */
export function ApprovalStatusView({
  request,
  payerWallet,
  className,
}: ApprovalStatusViewProps) {
  const {
    phase,
    countdownLabel,
    isExpired,
    isConfirmingDecline,
    canApprove,
    approve,
    requestDecline,
    cancelDecline,
    confirmDecline,
    reset,
  } = useApprovalDemo(request);

  const declineButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const approveButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const settledRef = React.useRef<HTMLDivElement | null>(null);
  const expiredNoteRef = React.useRef<HTMLParagraphElement | null>(null);
  const wasConfirming = React.useRef(false);
  const wasApproving = React.useRef(false);
  const wasSettled = React.useRef(false);

  const isSettled = phase === "approved" || phase === "declined";

  // Both buttons are gone once the request settles, so focus moves to the
  // outcome message instead of falling back to <body>.
  React.useEffect(() => {
    if (phase === "approved" || phase === "declined") {
      settledRef.current?.focus();
    }
  }, [phase]);

  // The demo pause can outlast the window: the phase then returns to pending
  // with the buttons still unmounted, so focus would fall to <body> and the
  // expiry would never be announced. Focus the expired note for that one
  // transition only; the note is also rendered for a fixture that was already
  // expired on load, and that must not steal focus.
  React.useEffect(() => {
    if (wasApproving.current && phase === "pending" && isExpired) {
      expiredNoteRef.current?.focus();
    }
    wasApproving.current = phase === "approving";
  }, [phase, isExpired]);

  // "Run the demo again" unmounts itself. Focus moves back into the card so a
  // keyboard user restarts from the Approve button instead of <body>.
  React.useEffect(() => {
    if (wasSettled.current && phase === "pending" && !isExpired) {
      approveButtonRef.current?.focus();
    }
    wasSettled.current = isSettled;
  }, [phase, isExpired, isSettled]);

  // Escape or "Keep request" closes the dialog; the trigger takes focus back
  // so the keyboard user is not dropped at the top of the page. After a
  // confirmed decline both buttons are gone, so the settled message below owns
  // focus instead: focusing a detached trigger would land on <body>.
  React.useEffect(() => {
    if (wasConfirming.current && !isConfirmingDecline && !isSettled) {
      declineButtonRef.current?.focus();
    }
    wasConfirming.current = isConfirmingDecline;
  }, [isConfirmingDecline, isSettled]);

  return (
    <div className={className}>
      <ApprovalCard
        request={request}
        phase={phase}
        countdownLabel={countdownLabel}
        isExpired={isExpired}
        payerWallet={payerWallet}
        onApprove={approve}
        onDecline={requestDecline}
        declineButtonRef={declineButtonRef}
        approveButtonRef={approveButtonRef}
        settledRef={settledRef}
      />

      {phase === "approving" && (
        // A local pause, not a network round trip: the escrow flow's
        // "Confirming on Stellar… / broadcasting" copy would claim a
        // transaction that this demo never sends.
        <div
          className="mt-4 flex items-start gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4"
          role="status"
          aria-live="polite"
        >
          <Loader2
            className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-foreground">
              Approving the deposit (demo)
            </p>
            <p className="text-xs text-muted-foreground">
              Simulating the approval for about a second. Demo only: no wallet
              is connected, so nothing is signed, sent or charged.
            </p>
          </div>
        </div>
      )}

      {isSettled && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 h-11 w-full sm:w-auto"
          onClick={reset}
        >
          Run the demo again
        </Button>
      )}

      {!canApprove && phase === "pending" && isExpired && (
        <p
          ref={expiredNoteRef}
          id="approval-expired-note"
          role="status"
          // Focus target after an approval attempt ends past the deadline.
          // The countdown itself is not a live region: it updates every second.
          tabIndex={-1}
          className="mt-3 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Nothing was paid. Expired requests cannot be approved.
        </p>
      )}

      <DeclineDialog
        open={isConfirmingDecline}
        stayName={request.apartment.name}
        onClose={cancelDecline}
        onConfirm={confirmDecline}
      />
    </div>
  );
}
