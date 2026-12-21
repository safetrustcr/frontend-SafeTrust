import { AgentActivityPage } from "@/components/agent/AgentActivityPage";

interface AgentDashboardPageProps {
  searchParams: Promise<{ state?: string }>;
}

export default async function AgentDashboardPage({
  searchParams,
}: AgentDashboardPageProps) {
  const { state } = await searchParams;

  return <AgentActivityPage showEmptyState={state === "empty"} />;
}
