"use client";

import { ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { ResponsiveTable, type Column } from "@/components/ui/responsive-table";
import { STELLAR_NETWORK_NAME } from "@/lib/stellar/network";
import type { PaidCall, PaymentStatus } from "./types";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { ProtocolChip } from "./ProtocolChip";

type StatusFilter = PaymentStatus | "all";

const formatAmount = (amount: number) => `${amount.toFixed(2)} USDC`;

const explorerTransactionUrl = (hash: string) => {
  const network = STELLAR_NETWORK_NAME === "mainnet" ? "public" : "testnet";
  return `https://stellar.expert/explorer/${network}/tx/${hash}`;
};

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

  const columns: Column<PaidCall>[] = [
    { key: "date", header: "Date", cell: (call) => call.date },
    { key: "kind", header: "What it was", cell: (call) => call.kind },
    { key: "stay", header: "Stay", cell: (call) => call.stay },
    {
      key: "protocol",
      header: "Protocol",
      cell: (call) => <ProtocolChip protocol={call.protocol} />,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (call) => formatAmount(call.amount),
    },
    {
      key: "status",
      header: "Status",
      cell: (call) => <PaymentStatusBadge status={call.status} />,
    },
    {
      key: "transaction",
      header: "Transaction",
      cell: (call) => (
        <a
          href={explorerTransactionUrl(call.transactionHash)}
          target="_blank"
          rel="noreferrer"
          aria-label={`View transaction for ${call.kind} on Stellar Expert`}
          className="inline-flex items-center gap-1 text-primary hover:underline"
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
      />
      {footer}
    </section>
  );
}
