import { render, screen } from "@testing-library/react";
import DashboardLinkLabelForUser from "./DashboardLinkLabelForUser";

let mockState: { user: { roles: string[] } | null; loading: boolean };
jest.mock("@/hooks/useCurrentUser", () => ({
  useCurrentUser: () => mockState,
}));

describe("DashboardLinkLabelForUser (#750)", () => {
  it.each([
    ["a signed-out visitor", { user: null, loading: false }, "Go to dashboard"],
    [
      "a guest",
      { user: { roles: ["guest"] }, loading: false },
      "Go to dashboard",
    ],
    ["loading auth", { user: null, loading: true }, "Go to dashboard"],
    [
      "a host",
      { user: { roles: ["guest", "host"] }, loading: false },
      "Switch to host view",
    ],
    [
      "an admin",
      { user: { roles: ["admin"] }, loading: false },
      "Switch to host view",
    ],
  ])("labels the link for %s", (_, state, label) => {
    mockState = state;
    render(<DashboardLinkLabelForUser />);
    expect(screen.getByText(label)).toBeTruthy();
  });
});
