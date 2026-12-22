import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  ApprovalStatusView,
  DEMO_AGENT_WALLET,
  getDemoApprovalRequest,
} from "@/features/agent-payments";

export default async function AgentApprovalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const request = getDemoApprovalRequest(id);

  // An unknown id is a 404, never an empty screen: the real query will filter
  // by the signed-in user, so a request that belongs to someone else has to
  // look exactly like one that does not exist.
  if (!request) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-6 sm:px-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to dashboard
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Deposit approval</h1>
        <p className="text-sm text-muted-foreground">
          Your assistant asked to pay a deposit for a stay. Check the details,
          then approve or decline.
        </p>
      </header>

      <ApprovalStatusView
        request={request}
        payerWallet={DEMO_AGENT_WALLET.address}
      />
    </div>
  );
}
