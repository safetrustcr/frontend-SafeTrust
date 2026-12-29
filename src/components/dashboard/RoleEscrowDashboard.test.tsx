import { render, screen } from "@testing-library/react";
import { RoleEscrowDashboard } from "./RoleEscrowDashboard";

jest.mock("./DashboardHeader", () => ({
  DashboardHeader: () => <div data-testid="dashboard-header" />,
}));

jest.mock("./EscrowsByStatus", () => ({
  EscrowsByStatus: () => <div data-testid="escrows-by-status" />,
}));

jest.mock("./RecentActivity", () => ({
  RecentActivity: () => <div data-testid="recent-activity" />,
}));

jest.mock("./QuickActions", () => ({
  QuickActions: () => <div data-testid="quick-actions" />,
}));

jest.mock("./EscrowTable", () => ({
  EscrowTable: () => <div data-testid="escrow-table" />,
}));

describe("RoleEscrowDashboard", () => {
  const originalDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE;
  afterEach(() => {
    if (originalDemoMode === undefined) {
      delete process.env.NEXT_PUBLIC_DEMO_MODE;
    } else {
      process.env.NEXT_PUBLIC_DEMO_MODE = originalDemoMode;
    }
  });

  it("hides View All outside demo mode, where it would lead back here", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "false";
    render(<RoleEscrowDashboard userRole="guest" escrows={[]} />);

    expect(
      screen.queryByRole("link", { name: /view all/i }),
    ).not.toBeInTheDocument();
  });

  it("links to the sample bookings in demo mode", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    render(<RoleEscrowDashboard userRole="guest" escrows={[]} />);

    const link = screen.getByRole("link", { name: /view all/i });

    expect(link).toHaveAttribute("href", "/dashboard/escrow");
  });
});
