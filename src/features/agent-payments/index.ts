// Public API of the agent-payments feature. app/, other features and shared
// code import agent payments only from "@/features/agent-payments"
// (enforced by ESLint).

// Types
export type * from "./model/types";

// Formatting
export {
  formatUsdc,
  shortAddress,
  stellarExpertTxUrl,
  sumUsdc,
} from "./model/format";

// Demo data (Costa Rica scenario until the dApp endpoints are wired)
export {
  AGENT_EXAMPLE_CHECKS,
  AGENT_PRICES,
  DEMO_AGENT_ACTIVITY,
  DEMO_AGENT_BUDGET,
  DEMO_AGENT_PAYMENTS,
  DEMO_AGENT_WALLET,
  DEMO_APPROVAL_ID,
  DEMO_APPROVAL_REQUESTS,
  DEMO_EXPIRED_APPROVAL_ID,
  DEMO_SPENDING_LIMITS,
  getAgentExampleTotalUsdc,
  getAgentPriceFee,
  getDemoApprovalRequest,
} from "./data/demo";

// Public "Book with your AI assistant" page (issue #815)
export { AiAssistantLanding } from "./components/AiAssistantLanding";

// Deposit approval screen
export { ApprovalCard, formatStayDate } from "./components/ApprovalCard";
export type { ApprovalCardProps } from "./components/ApprovalCard";
export { ApprovalStatusView } from "./components/ApprovalStatusView";
export type { ApprovalStatusViewProps } from "./components/ApprovalStatusView";
export { DeclineDialog } from "./components/DeclineDialog";
export type { DeclineDialogProps } from "./components/DeclineDialog";
export {
  DEMO_APPROVE_DELAY_MS,
  useApprovalDemo,
} from "./hooks/useApprovalDemo";
export type { UseApprovalDemoResult } from "./hooks/useApprovalDemo";

// Spending limits settings (issue #818)
export { SpendingLimitsForm } from "./components/SpendingLimitsForm";
export {
  validateAmount,
  validateLimits,
  type LimitsErrors,
  type LimitsField,
  type LimitsValues,
} from "./model/validateLimits";
