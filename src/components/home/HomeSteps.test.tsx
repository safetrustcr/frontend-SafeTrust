import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { HomeSteps } from "./HomeSteps";

jest.mock("@/components/home/HomeMotion", () => ({
  HomeMotionSection: ({ children }: { children: ReactNode }) => (
    <section>{children}</section>
  ),
  HomeMotionItem: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  HomeMotionStep: ({ children }: { children: ReactNode }) => (
    <li>{children}</li>
  ),
}));

describe("HomeSteps", () => {
  it("selects the guest steps and guide by default", () => {
    render(<HomeSteps />);

    expect(screen.getByRole("radio", { name: "I'm a guest" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("list", { name: "Guest steps" }).children,
    ).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: /Read the guest guide/ }),
    ).toHaveAttribute("href", "/help/guest-guide");
    expect(screen.queryByRole("list", { name: "Host steps" })).toBeNull();
  });

  it("shows host steps and guide when the host option is selected", () => {
    render(<HomeSteps />);

    fireEvent.click(screen.getByRole("radio", { name: "I'm a host" }));

    expect(screen.getByRole("radio", { name: "I'm a host" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("list", { name: "Host steps" }).children,
    ).toHaveLength(3);
    expect(
      screen.getByRole("heading", { name: "Get a host account" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Read the host guide/ }),
    ).toHaveAttribute("href", "/help/host-guide");
    expect(screen.queryByRole("list", { name: "Guest steps" })).toBeNull();
  });

  it("moves selection and focus between options with arrow keys", () => {
    render(<HomeSteps />);
    const guestOption = screen.getByRole("radio", { name: "I'm a guest" });
    const hostOption = screen.getByRole("radio", { name: "I'm a host" });

    guestOption.focus();
    fireEvent.keyDown(guestOption, { key: "ArrowRight" });

    expect(hostOption).toHaveAttribute("aria-checked", "true");
    expect(hostOption).toHaveFocus();
    expect(
      screen.getByRole("list", { name: "Host steps" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(hostOption, { key: "ArrowLeft" });
    expect(guestOption).toHaveAttribute("aria-checked", "true");
    expect(guestOption).toHaveFocus();
  });
});
