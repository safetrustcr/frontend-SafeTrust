import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { SideBar } from "./SideBar";
import { NAV_ITEMS } from "./nav-items";
import { usePathname } from "next/navigation";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

jest.mock("@/features/messages", () => ({
  UnreadBadge: () => <span data-testid="unread-badge" />,
}));

jest.mock("@/components/auth/LogoutButton", () => ({
  LogoutButton: () => <div data-testid="logout-button" />,
}));

// Mock useCurrentUser to avoid triggering Firebase SDK initialisation in tests.
let mockRoles: string[] = ["guest", "host"];
let mockLoading = false;
jest.mock("@/hooks/useCurrentUser", () => ({
  useCurrentUser: () => ({
    user: mockLoading
      ? null
      : {
          uid: "test-user-123",
          email: "test@example.com",
          roles: mockRoles,
          activeRole: mockRoles.includes("host") ? "host" : "guest",
        },
    loading: mockLoading,
  }),
}));

const HOST_ONLY = ["Hotels", "New Hotel", "My apartments", "New Apartment"];

describe("SideBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRoles = ["guest", "host"];
    mockLoading = false;
    (usePathname as jest.Mock).mockReturnValue("/dashboard");
  });

  it.each([
    ["host", ["guest", "host"]],
    ["admin", ["admin"]],
  ])("shows the host-only items to a %s", (_, roles) => {
    mockRoles = roles;
    render(<SideBar />);
    for (const label of HOST_ONLY) {
      expect(
        screen.getByRole("link", { name: new RegExp(`^${label}`) }),
      ).toBeInTheDocument();
    }
  });

  it("hides the host-only items from a guest", () => {
    mockRoles = ["guest"];
    render(<SideBar />);
    for (const label of HOST_ONLY) {
      expect(
        screen.queryByRole("link", { name: new RegExp(`^${label}`) }),
      ).not.toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: /profile/i })).toBeInTheDocument();
  });

  it("keeps the host-only items hidden while auth is loading", () => {
    mockLoading = true;
    render(<SideBar />);
    for (const label of HOST_ONLY) {
      expect(
        screen.queryByRole("link", { name: new RegExp(`^${label}`) }),
      ).not.toBeInTheDocument();
    }
  });

  it("ensures no two nav items share an href", () => {
    expect(new Set(NAV_ITEMS.map((i) => i.href)).size).toBe(NAV_ITEMS.length);
  });

  it("renders Profile link in sidebar", () => {
    render(<SideBar />);
    const profileLink = screen.getByRole("link", { name: /profile/i });
    expect(profileLink).toBeInTheDocument();
    expect(profileLink).toHaveAttribute("href", "/dashboard/profile");
  });

  it("aligns its fixed position and height with the shared header offsets", () => {
    render(<SideBar />);
    const sidebar = screen.getByRole("navigation").parentElement?.parentElement;

    expect(sidebar).toHaveStyle({
      top: "calc(var(--demo-banner-height, 0px) + 4rem)",
      height: "calc(100dvh - var(--demo-banner-height, 0px) - 4rem)",
    });
  });

  it("highlights Profile link and sets aria-current when pathname is /dashboard/profile", () => {
    (usePathname as jest.Mock).mockReturnValue("/dashboard/profile");
    render(<SideBar />);
    const profileLink = screen.getByRole("link", { name: /profile/i });
    expect(profileLink).toHaveClass("bg-nav-active");
    expect(profileLink).toHaveAttribute("aria-current", "page");
  });

  it("prioritizes exact match over prefix match for nested item routes", () => {
    (usePathname as jest.Mock).mockReturnValue("/dashboard/hotels/new");
    render(<SideBar />);
    const newHotelLink = screen.getByRole("link", { name: /new hotel/i });
    const hotelsLink = screen.getByRole("link", { name: /^hotels/i });

    expect(newHotelLink).toHaveAttribute("aria-current", "page");
    expect(newHotelLink).toHaveClass("bg-nav-active");
    expect(hotelsLink).not.toHaveAttribute("aria-current");
    expect(hotelsLink).not.toHaveClass("bg-nav-active");
  });

  it("preserves prefix match for nested routes without their own item", () => {
    (usePathname as jest.Mock).mockReturnValue("/dashboard/hotels/123/edit");
    render(<SideBar />);
    const hotelsLink = screen.getByRole("link", { name: /^hotels/i });

    expect(hotelsLink).toHaveAttribute("aria-current", "page");
    expect(hotelsLink).toHaveClass("bg-nav-active");
  });

  it("calls onClose when Profile link is clicked", () => {
    const handleClose = jest.fn();
    render(<SideBar onClose={handleClose} />);
    const profileLink = screen.getByRole("link", { name: /profile/i });
    fireEvent.click(profileLink);
    expect(handleClose).toHaveBeenCalled();
  });

  it("renders a Messages link with the unread badge", () => {
    render(<SideBar />);
    const messagesLink = screen.getByRole("link", { name: /messages/i });
    expect(messagesLink).toBeInTheDocument();
    expect(messagesLink).toHaveAttribute("href", "/dashboard/messages");
    expect(messagesLink).toContainElement(screen.getByTestId("unread-badge"));
  });

  it("announces the unread notification count to screen readers", () => {
    render(<SideBar />);
    const badge = screen.getByTestId("sidebar-notification-unread-count");

    expect(badge).not.toHaveAttribute("aria-label");
    expect(badge.querySelector('[aria-hidden="true"]')).toHaveTextContent("2");
    expect(badge.querySelector(".sr-only")).toHaveTextContent(
      "2 unread notifications",
    );
  });
});
