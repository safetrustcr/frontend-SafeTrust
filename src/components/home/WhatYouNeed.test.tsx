import { render, screen } from "@testing-library/react";
import { WhatYouNeed } from "./WhatYouNeed";

describe("WhatYouNeed", () => {
  it("explains browse, booking-account, and wallet requirements", () => {
    render(<WhatYouNeed />);

    expect(screen.getByText("No account needed.")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Create a free account for rental checkout; the room demo is public.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Connect a Stellar wallet at checkout."),
    ).toBeInTheDocument();
  });
});
