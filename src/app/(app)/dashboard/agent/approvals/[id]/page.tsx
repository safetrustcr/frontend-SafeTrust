import Link from "next/link";

interface ApprovalPageProps {
  params: Promise<{ id: string }>;
}

export default async function AgentApprovalPage({ params }: ApprovalPageProps) {
  await params;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Assistant approval</h1>
      <p className="text-muted-foreground">
        This demo approval is available to review, but no live payment will be
        created.
      </p>
      <Link
        href="/dashboard/agent"
        className="text-sm font-medium text-primary hover:underline"
      >
        Back to AI assistant
      </Link>
    </div>
  );
}
