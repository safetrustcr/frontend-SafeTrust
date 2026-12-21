import { render, screen } from "@testing-library/react";
import { BudgetMeter } from "./BudgetMeter";

describe("BudgetMeter", () => {
  it("uses the normal bar color below 90 percent", () => {
    render(<BudgetMeter spent={0.12} limit={0.15} />);

    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "0.12",
    );
    expect(screen.getByRole("progressbar").firstChild).toHaveClass(
      "bg-primary",
    );
  });

  it("uses the destructive bar color above 90 percent", () => {
    render(<BudgetMeter spent={0.14} limit={0.15} />);

    expect(screen.getByRole("progressbar").firstChild).toHaveClass(
      "bg-destructive",
    );
  });

  it("uses the destructive bar color at exactly 90 percent", () => {
    render(<BudgetMeter spent={0.135} limit={0.15} />);

    expect(screen.getByRole("progressbar").firstChild).toHaveClass(
      "bg-destructive",
    );
  });
});
