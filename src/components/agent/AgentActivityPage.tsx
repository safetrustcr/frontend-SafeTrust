import Link from "next/link";
import { AlertCircle, Bot } from "lucide-react";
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
  const pendingApprovalId = showEmptyState ? null : "approval-demo-001";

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
          className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-950/60"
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
          action={
            <Link
              href="/ai-assistant"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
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
          className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          Change limits
        </Link>
      </div>
    </div>
  );
}
