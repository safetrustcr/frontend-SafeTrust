import { cn } from "@/lib/utils";
import type { PaymentStatus } from "./types";

const statusDetails: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  settled: {
    label: "Settled",
    className:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300",
  },
  pending: {
    label: "Pending",
    className: "border-primary/20 bg-primary/10 text-primary",
  },
  released: {
    label: "Released (hold ended)",
    className: "border-border bg-muted text-muted-foreground",
  },
  failed: {
    label: "Failed",
    className:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
  },
};

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className,
}: PaymentStatusBadgeProps) {
  const { label, className: statusClassName } = statusDetails[status];

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        statusClassName,
        className,
      )}
    >
      {label}
    </span>
  );
}
