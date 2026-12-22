import { render, screen } from "@testing-library/react";
import AgentApprovalPage from "./page";
import {
  DEMO_APPROVAL_ID,
  DEMO_EXPIRED_APPROVAL_ID,
} from "@/features/agent-payments";

jest.mock("next/navigation", () => ({
  notFound: jest.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("AgentApprovalPage", () => {
  it("renders the demo approval for a known id", async () => {
    const Page = await AgentApprovalPage({
      params: Promise.resolve({ id: DEMO_APPROVAL_ID }),
    });
    render(Page);

    expect(
      screen.getByRole("heading", { name: /deposit approval/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Villa Arenal Vista")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to dashboard/i }),
    ).toHaveAttribute("href", "/dashboard");
  });

  it("renders an expired request without an approve action", async () => {
    const Page = await AgentApprovalPage({
      params: Promise.resolve({ id: DEMO_EXPIRED_APPROVAL_ID }),
    });
    render(Page);

    expect(
      screen.getByRole("heading", { name: /this request expired/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /approve deposit/i }),
    ).toBeDisabled();
  });

  it("treats an unknown id as not found", async () => {
    await expect(
      AgentApprovalPage({ params: Promise.resolve({ id: "nope" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("does not resolve an inherited object key", async () => {
    for (const id of ["__proto__", "constructor", "toString"]) {
      await expect(
        AgentApprovalPage({ params: Promise.resolve({ id }) }),
      ).rejects.toThrow("NEXT_NOT_FOUND");
    }
  });
});
