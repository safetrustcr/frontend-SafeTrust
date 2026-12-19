// Public API of the agent-payments feature. app/, other features and shared
// code import agent payments only from "@/features/agent-payments"
// (enforced by ESLint).

// Types
export type * from "./model/types";

// Formatting
export { formatUsdc, shortAddress, stellarExpertTxUrl } from "./model/format";

// Demo data (Costa Rica scenario until the dApp endpoints are wired)
export {
  DEMO_AGENT_ACTIVITY,
  DEMO_AGENT_BUDGET,
  DEMO_AGENT_PAYMENTS,
  DEMO_AGENT_WALLET,
  DEMO_APPROVAL_REQUESTS,
  DEMO_SPENDING_LIMITS,
} from "./data/demo";
