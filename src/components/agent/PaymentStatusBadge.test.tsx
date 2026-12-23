import { render, screen } from "@testing-library/react";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

describe("PaymentStatusBadge", () => {
  it.each([
    ["settled", "Settled"],
    ["pending", "Pending"],
    ["released", "Released (hold ended)"],
    ["failed", "Failed"],
  ] as const)("shows the %s status label", (status, label) => {
    render(<PaymentStatusBadge status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
