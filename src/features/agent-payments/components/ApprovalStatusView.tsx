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
  const settledRef = React.useRef<HTMLDivElement | null>(null);
  const wasConfirming = React.useRef(false);

  const isSettled = phase === "approved" || phase === "declined";

  // Both buttons are gone once the request settles, so focus moves to the
  // outcome message instead of falling back to <body>.
  React.useEffect(() => {
    if (phase === "approved" || phase === "declined") {
      settledRef.current?.focus();
    }
  }, [phase]);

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
        settledRef={settledRef}
      />

      {phase === "approving" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4"
        >
          <Loader2
            className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary"
            aria-hidden="true"
          />
          <div className="text-sm">
            <p className="font-medium text-foreground">Approving the deposit</p>
            <p className="mt-0.5 text-muted-foreground">
              Demo only: no wallet is connected, so nothing is signed, sent or
              charged. This is a fixed pause of about a second.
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
          id="approval-expired-note"
          className="mt-3 text-xs text-muted-foreground"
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
