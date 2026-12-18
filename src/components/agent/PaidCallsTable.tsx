"use client";

import { ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import type { PaidCall, PaymentStatus } from "./types";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { ProtocolChip } from "./ProtocolChip";

type StatusFilter = PaymentStatus | "all";

const formatAmount = (amount: number) => `${amount.toFixed(2)} USDC`;

const explorerTransactionUrl = (hash: string) =>
  `https://stellar.expert/explorer/public/tx/${hash}`;

interface PaidCallsTableProps {
  calls: PaidCall[];
}

export function PaidCallsTable({ calls }: PaidCallsTableProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const visibleCalls = useMemo(
    () =>
      statusFilter === "all"
        ? calls
        : calls.filter((call) => call.status === statusFilter),
    [calls, statusFilter],
  );
  const total = visibleCalls.reduce(
    (sum, call) => sum + (call.status === "failed" ? 0 : call.amount),
    0,
  );

  const columns: ResponsiveTableColumn<PaidCall>[] = [
    { key: "date", label: "Date", render: (call) => call.date },
    { key: "kind", label: "What it was", render: (call) => call.kind },
    { key: "stay", label: "Stay", render: (call) => call.stay },
    {
      key: "protocol",
      label: "Protocol",
      render: (call) => <ProtocolChip protocol={call.protocol} />,
    },
    { key: "amount", label: "Amount", render: (call) => formatAmount(call.amount) },
    {
      key: "status",
      label: "Status",
      render: (call) => <PaymentStatusBadge status={call.status} />,
    },
    {
      key: "transaction",
      label: "Transaction",
      render: (call) => (
        <a
          href={explorerTransactionUrl(call.transactionHash)}
          target="_blank"
          rel="noreferrer"
          aria-label={`View transaction for ${call.kind} on Stellar Expert`}
          className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
        >
          View
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      ),
    },
  ];

  const footer = (
    <div className="flex items-center justify-between gap-3">
      <span className="font-medium">Total for visible calls</span>
      <span className="font-semibold tabular-nums">{formatAmount(total)}</span>
    </div>
  );

  return (
    <section aria-labelledby="paid-calls-heading" className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="paid-calls-heading" className="text-lg font-semibold">
          Paid calls
        </h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="h-9 rounded-md border bg-background px-2 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="settled">Settled</option>
            <option value="pending">Pending</option>
            <option value="released">Released</option>
            <option value="failed">Failed</option>
          </select>
        </label>
      </div>
      <ResponsiveTable
        columns={columns}
        rows={visibleCalls}
        getRowKey={(call) => call.id}
        renderFooter={footer}
      />
    </section>
  );
}
