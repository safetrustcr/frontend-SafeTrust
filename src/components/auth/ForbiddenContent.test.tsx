import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { ForbiddenContent, isHostArea } from "./ForbiddenContent";

const setPath = (pathname: string) =>
  window.history.replaceState(null, "", pathname);

describe("ForbiddenContent (#750)", () => {
  it.each([
    "/dashboard/hotels",
    "/dashboard/hotels/new",
    "/dashboard/apartments",
    "/dashboard/apartments/abc/edit",
  ])("explains host areas on %s", (pathname) => {
    setPath(pathname);
    render(<ForbiddenContent />);

    expect(
      screen.getByRole("heading", { name: "This area is for hosts" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "How to get a host account" }),
    ).toHaveAttribute("href", "/help/host-guide");
    expect(
      screen.getByRole("link", { name: "Go to dashboard" }),
    ).toHaveAttribute("href", "/dashboard");
  });

  it("keeps the generic message elsewhere", () => {
    setPath("/403");
    render(<ForbiddenContent />);

    expect(
      screen.getByRole("heading", { name: "Access denied" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "How to get a host account" }),
    ).not.toBeInTheDocument();
  });

  it("does not treat look-alike paths as host areas", () => {
    expect(isHostArea("/dashboard/hotelsx")).toBe(false);
    expect(isHostArea("/hotels")).toBe(false);
    expect(isHostArea(null)).toBe(false);
  });
});
