import Link from "next/link";

export default function AiAssistantPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">AI assistant</h1>
      <p className="mt-3 text-muted-foreground">
        Review demo assistant activity and payment information.
      </p>
      <Link
        href="/dashboard/agent"
        className="mt-6 inline-flex text-sm font-medium text-primary hover:underline"
      >
        Open AI assistant activity
      </Link>
    </main>
  );
}
