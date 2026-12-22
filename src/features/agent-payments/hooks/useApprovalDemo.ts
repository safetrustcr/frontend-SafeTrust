"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApprovalPhase, ApprovalRequest } from "../model/types";

/** How long the demo pretends the wallet round trip takes. */
export const DEMO_APPROVE_DELAY_MS = 1500;

/**
 * Window a replayed demo gets. "Run the demo again" has to hand the user a
 * request they can actually approve, so a replay always starts with a fresh
 * window instead of the deadline the fixture was rendered with.
 */
export const DEMO_REPLAY_WINDOW_MS = 15 * 60_000;

export interface UseApprovalDemoResult {
  phase: ApprovalPhase;
  /** Milliseconds left, or `null` until the timer has mounted on the client. */
  remainingMs: number | null;
  /** `false` until the countdown has mounted, so nothing is disabled too early. */
  isExpired: boolean;
  /** mm:ss label, or "Expired" once the window has closed. */
  countdownLabel: string;
  /** True while the decline confirmation dialog is open. */
  isConfirmingDecline: boolean;
  /** Approve is only allowed once, while pending and inside the window. */
  canApprove: boolean;
  approve: () => void;
  requestDecline: () => void;
  cancelDecline: () => void;
  confirmDecline: () => void;
  /** Puts the demo back to its first frame. */
  reset: () => void;
}

/** Maps a persisted status onto the phase the demo starts in. */
function phaseForStatus(status: ApprovalRequest["status"]): ApprovalPhase {
  switch (status) {
    case "approved":
    case "used":
      return "approved";
    case "declined":
      return "declined";
    default:
      return "pending";
  }
}

function toCountdownLabel(remainingMs: number): string {
  if (remainingMs <= 0) return "Expired";
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Drives the demo approval screen: a local state machine plus a countdown.
 *
 * Nothing here talks to a wallet, Hasura or the settlement service. The
 * approving phase is a fixed delay, which is enough to show the waiting state
 * without pretending a transaction happened.
 */
export function useApprovalDemo(
  request: ApprovalRequest,
): UseApprovalDemoResult {
  const [phase, setPhase] = useState<ApprovalPhase>(() =>
    phaseForStatus(request.status),
  );
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [isConfirmingDecline, setConfirmingDecline] = useState(false);
  const approveTimeout = useRef<number | null>(null);

  // The deadline is local state so that a replay can replace a closed window
  // with a fresh one. The route renders one request per page, so this is
  // initialised once and only moved by `reset`.
  const [expiresAtMs, setExpiresAtMs] = useState(() =>
    new Date(request.expiresAt).getTime(),
  );

  /** The deadline is re-read from the clock, never trusted from state. */
  const isPastDeadline = useCallback(
    () => Date.now() >= expiresAtMs,
    [expiresAtMs],
  );

  useEffect(() => {
    const tick = () => setRemainingMs(Math.max(0, expiresAtMs - Date.now()));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [expiresAtMs]);

  useEffect(
    () => () => {
      if (approveTimeout.current !== null) {
        window.clearTimeout(approveTimeout.current);
      }
    },
    [],
  );

  // A fixture the server already knows is expired renders as expired on the
  // first paint too: `remainingMs` is null until the timer mounts, and an
  // enabled Approve button for a closed window would be a hydration flash.
  // Before the timer mounts there is no clock reading, so the persisted status
  // decides; after that the local deadline wins, which keeps a replayed demo
  // approvable even when the fixture it started from had expired.
  const isExpired =
    remainingMs !== null ? remainingMs <= 0 : request.status === "expired";
  const canApprove = phase === "pending" && !isExpired;

  const approve = useCallback(() => {
    if (phase !== "pending") return;
    // The window can close between the last tick and the click, so the
    // deadline is checked here as well as in the render.
    if (isPastDeadline()) {
      setRemainingMs(0);
      return;
    }
    setPhase("approving");
    approveTimeout.current = window.setTimeout(() => {
      approveTimeout.current = null;
      // The demo delay can outlast the window, so the deadline is checked
      // again before the request is reported as approved.
      if (isPastDeadline()) {
        setRemainingMs(0);
        setPhase("pending");
        return;
      }
      setPhase("approved");
    }, DEMO_APPROVE_DELAY_MS);
  }, [phase, isPastDeadline]);

  const requestDecline = useCallback(() => {
    if (phase !== "pending") return;
    setConfirmingDecline(true);
  }, [phase]);

  const cancelDecline = useCallback(() => setConfirmingDecline(false), []);

  const confirmDecline = useCallback(() => {
    setConfirmingDecline(false);
    setPhase((current) => (current === "pending" ? "declined" : current));
  }, []);

  const reset = useCallback(() => {
    if (approveTimeout.current !== null) {
      window.clearTimeout(approveTimeout.current);
      approveTimeout.current = null;
    }
    setConfirmingDecline(false);
    // Replaying always restarts the interaction as a pending request with a
    // fresh window: restoring the persisted status would drop an approved or
    // expired fixture back into a terminal phase with no buttons.
    setExpiresAtMs(Date.now() + DEMO_REPLAY_WINDOW_MS);
    setRemainingMs(DEMO_REPLAY_WINDOW_MS);
    setPhase("pending");
  }, []);

  return {
    phase,
    remainingMs,
    isExpired,
    countdownLabel: remainingMs === null ? "" : toCountdownLabel(remainingMs),
    isConfirmingDecline,
    canApprove,
    approve,
    requestDecline,
    cancelDecline,
    confirmDecline,
    reset,
  };
}
