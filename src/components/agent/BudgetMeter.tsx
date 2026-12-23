import { cn } from "@/lib/utils";

interface BudgetMeterProps {
  spent: number;
  limit: number;
}

const formatAmount = (amount: number) => amount.toFixed(2);

export function BudgetMeter({ spent, limit }: BudgetMeterProps) {
  const percentage = limit > 0 ? (spent / limit) * 100 : 0;
  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
  const isNearLimit = percentage >= 90;

  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Budget</h2>
        <p className="text-sm text-muted-foreground">
          {formatAmount(spent)} of {formatAmount(limit)} USDC used
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Agent budget used"
        aria-valuenow={spent}
        aria-valuemin={0}
        aria-valuemax={limit}
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            isNearLimit ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
    </section>
  );
}
