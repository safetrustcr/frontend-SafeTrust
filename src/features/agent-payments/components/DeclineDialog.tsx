"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface DeclineDialogProps {
  open: boolean;
  /** Listing name, so the confirmation says what is being refused. */
  stayName: string;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Declining moves money-adjacent state, so it takes a second, explicit step:
 * the card button only opens this dialog, and nothing changes until the
 * confirm button inside it is pressed.
 */
export function DeclineDialog({
  open,
  stayName,
  onClose,
  onConfirm,
}: DeclineDialogProps) {
  const [reason, setReason] = React.useState("");
  // Set when the dialog closes because the decline was confirmed.
  const confirmedRef = React.useRef(false);

  // Each new visit starts clean so a stale note never rides along.
  React.useEffect(() => {
    if (!open) {
      setReason("");
      confirmedRef.current = false;
    }
  }, [open]);

  const handleConfirm = () => {
    confirmedRef.current = true;
    onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        // Confirming a decline unmounts the Decline button. Radix would then
        // restore focus to that detached element and drop the keyboard user on
        // <body>; the card's settled message owns focus instead.
        onCloseAutoFocus={(event) => {
          if (confirmedRef.current) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Decline this request?</DialogTitle>
          <DialogDescription>
            Your assistant will not pay the deposit for {stayName}. The hold is
            released and you can approve a new request later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="decline-reason">Reason (optional)</Label>
          <Textarea
            id="decline-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Too expensive, wrong dates..."
            rows={3}
            maxLength={280}
          />
          <p className="text-xs text-muted-foreground">
            Demo only: the reason stays in this browser. Nothing has a backend
            to send it to yet, and nothing is saved.
          </p>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={onClose}
          >
            Keep request
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-11"
            onClick={handleConfirm}
          >
            Decline request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
