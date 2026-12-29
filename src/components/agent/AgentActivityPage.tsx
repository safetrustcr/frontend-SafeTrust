import { AlertCircle, Bot } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { AgentWalletCard } from "./AgentWalletCard";
import { BudgetMeter } from "./BudgetMeter";
import { DemoBadge } from "./DemoBadge";
import { PaidCallsTable } from "./PaidCallsTable";
import { demoPaidCalls } from "./types";

interface AgentActivityPageProps {
  showEmptyState?: boolean;
}

export function AgentActivityPage({
  showEmptyState = false,
}: AgentActivityPageProps) {
  const calls = showEmptyState ? [] : demoPaidCalls;
  const spent = calls.reduce(
    (sum, call) => sum + (call.status === "failed" ? 0 : call.amount),
    0,
  );
  // DEMO_APPROVAL_ID, written out: importing it from the feature index adds
  // about 120 kB to this route. AgentActivityPage.test.tsx checks it exists.
  const pendingApprovalId = showEmptyState ? null : "demo-approval-pending";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot aria-hidden="true" className="h-6 w-6" />
            <h1 className="text-2xl font-bold tracking-tight">AI assistant</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            What your assistant paid and booked for you
          </p>
        </div>
        <DemoBadge />
      </header>

      {pendingApprovalId && (
        <Link
          href={`/dashboard/agent/approvals/${pendingApprovalId}`}
          className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4 text-primary"
        >
          <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span className="font-medium">
            Your assistant is waiting for your approval
          </span>
        </Link>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <BudgetMeter spent={spent} limit={0.15} />
        <AgentWalletCard />
      </div>

      {showEmptyState ? (
        <EmptyState
          title="Your assistant has not paid for anything yet"
          description="This demo starts with no paid activity."
          action={
            <Link
              href="/ai-assistant"
              className="text-sm font-medium text-primary hover:underline"
            >
              Explore the AI assistant
            </Link>
          }
        />
      ) : (
        <PaidCallsTable calls={calls} />
      )}

      <div className="flex justify-end">
        <Link
          href="/dashboard/profile/agent"
          className="text-sm font-medium text-primary hover:underline"
        >
          Change limits
        </Link>
      </div>
    </div>
  );
}
