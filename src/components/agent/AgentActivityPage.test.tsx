import { render, screen } from "@testing-library/react";
import { getDemoApprovalRequest } from "@/features/agent-payments";
import { AgentActivityPage } from "./AgentActivityPage";

it("links the approval banner to an approval that exists", () => {
  render(<AgentActivityPage />);

  const href = screen
    .getByRole("link", { name: /waiting for your approval/i })
    .getAttribute("href")!;
  expect(getDemoApprovalRequest(href.split("/").pop()!)).not.toBeNull();
});
