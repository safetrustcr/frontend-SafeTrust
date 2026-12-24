import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "./Header";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import type { CurrentUser } from "@/hooks/useCurrentUser";

let mockUser: CurrentUser = null;
let mockAuthLoading = false;

jest.mock("@/hooks/useCurrentUser", () => ({
  useCurrentUser: () => ({ user: mockUser, loading: mockAuthLoading }),
}));

jest.mock("@/components/auth/LogoutButton", () => {
  const { forwardRef, createElement } = jest.requireActual(
    "react",
  ) as typeof import("react");
  // Must forward its ref: Radix menu items track their DOM node for focus.
  const MockLogoutButton = forwardRef<
    HTMLButtonElement,
    import("react").ComponentPropsWithoutRef<"button">
  >((props, ref) =>
    createElement("button", { type: "button", ref, ...props }, "Log out"),
  );
  return { LogoutButton: MockLogoutButton };
});

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({
    priority: _priority,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" {...props} />
  ),
}));

jest.mock("@/lib/firebase", () => ({
  auth: {},
}));

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn(),
}));

jest.mock("@/features/listings/components/SearchHeader", () => ({
  SearchHeader: () => <div data-testid="search-header" />,
}));

jest.mock("@/components/ui/ThemeToggle", () => ({
  ThemeToggle: () => <div data-testid="theme-toggle" />,
}));

describe("Header", () => {
  const mockPush = jest.fn();
  const mockUnsubscribe = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUser = null;
    mockAuthLoading = false;
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback(null);
      return mockUnsubscribe;
    });
  });

  it("renders the signed-out account menu when there is no user", async () => {
    render(<Header />);
    // The menu is code-split out of the header's first-load JS.
    const trigger = await screen.findByTestId("header-account-menu");
    expect(trigger).toHaveAccessibleName("Account menu");
    expect(trigger).not.toBeDisabled();
  });

  it("shows the verified user's name and initials in the account menu", async () => {
    mockUser = {
      uid: "user-1",
      email: "john@example.com",
      displayName: "John Doe",
      roles: ["guest"],
      activeRole: "guest",
    };

    render(<Header />);
    expect(
      await screen.findByTestId("header-account-menu"),
    ).toHaveAccessibleName("Account menu for John Doe");
    expect(screen.getByTestId("header-account-initials")).toHaveTextContent(
      "JD",
    );
  });

  it("links a signed-in user to the dashboard", () => {
    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback({ displayName: "John Doe" });
      return mockUnsubscribe;
    });

    render(<Header />);
    expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("does not show a dashboard link when signed out", () => {
    render(<Header />);
    expect(
      screen.queryByRole("link", { name: /dashboard/i }),
    ).not.toBeInTheDocument();
  });

  it("links to the help page when signed out", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: /^help$/i })).toHaveAttribute(
      "href",
      "/help",
    );
  });

  it("links to the help page when signed in", () => {
    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback({ displayName: "John Doe" });
      return mockUnsubscribe;
    });

    render(<Header />);
    expect(screen.getByRole("link", { name: /^help$/i })).toHaveAttribute(
      "href",
      "/help",
    );
  });

  it("links Profile to the dashboard profile for a signed-in user", async () => {
    mockUser = {
      uid: "user-1",
      email: "john@example.com",
      displayName: "John Doe",
      roles: ["guest"],
      activeRole: "guest",
    };
    render(<Header />);

    fireEvent.keyDown(await screen.findByTestId("header-account-menu"), {
      key: "Enter",
    });

    expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveAttribute(
      "href",
      "/dashboard/profile",
    );
    expect(
      screen.getByRole("menuitem", { name: "Log out" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Log in" }),
    ).not.toBeInTheDocument();
  });

  it("sends a signed-out visitor to login with a return path", async () => {
    render(<Header />);

    fireEvent.keyDown(await screen.findByTestId("header-account-menu"), {
      key: "Enter",
    });

    expect(screen.getByRole("menuitem", { name: "Messages" })).toHaveAttribute(
      "href",
      "/login?redirect=%2Fdashboard%2Fmessages",
    );
    expect(
      screen.queryByRole("menuitem", { name: "Log out" }),
    ).not.toBeInTheDocument();
  });

  it("navigates to /dashboard/notifications when notification bell is clicked", () => {
    render(<Header />);
    const bellButton = screen.getByRole("button", { name: /notifications/i });
    fireEvent.click(bellButton);
    expect(mockPush).toHaveBeenCalledWith("/dashboard/notifications");
  });

  it("offsets sticky positioning by the demo banner height", () => {
    const { container } = render(<Header />);
    expect(container.querySelector("header")).toHaveStyle({
      top: "var(--demo-banner-height, 0px)",
    });
  });

  it("does not render the navigation menu button without onMenuClick", () => {
    render(<Header />);
    expect(
      screen.queryByRole("button", { name: "Toggle navigation menu" }),
    ).not.toBeInTheDocument();
  });

  it("renders and invokes the navigation menu button with onMenuClick", () => {
    const onMenuClick = jest.fn();
    render(<Header onMenuClick={onMenuClick} />);

    const menuButton = screen.getByRole("button", {
      name: "Toggle navigation menu",
    });
    fireEvent.click(menuButton);

    expect(onMenuClick).toHaveBeenCalledTimes(1);
  });

  it("unsubscribes onAuthStateChanged on unmount", () => {
    const { unmount } = render(<Header />);
    unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});
