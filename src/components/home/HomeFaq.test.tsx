import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { HomeFaq } from "./HomeFaq";

const mockEnv = {
  network: "testnet" as "testnet" | "mainnet",
};

jest.mock("@/config/env", () => ({
  clientEnv: {
    get NEXT_PUBLIC_TRUSTLESS_NETWORK() {
      return mockEnv.network;
    },
  },
}));

beforeEach(() => {
  mockEnv.network = "testnet";
});

describe("HomeFaq", () => {
  it("has a section heading and native details/summary questions", () => {
    render(<HomeFaq />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: heading.textContent ?? "" }),
    ).toBeInTheDocument();

    const summaries = document.querySelectorAll("details > summary");
    expect(summaries).toHaveLength(3);
    expect(summaries[0]).toHaveTextContent("Who holds my money?");
    expect(summaries[1]).toHaveTextContent("What if something goes wrong?");
    expect(summaries[2]).toHaveTextContent("Is this real money?");
  });

  it("explains who holds the money and links to the escrow guide", () => {
    render(<HomeFaq />);

    expect(
      screen.getByText(
        /An escrow contract on Stellar holds it, not the host and not SafeTrust\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "How escrow payments work" }),
    ).toHaveAttribute("href", "/help/escrow-explained");
  });

  it("explains disputes and links to troubleshooting", () => {
    render(<HomeFaq />);

    expect(
      screen.getByText(
        /A dispute resolver reviews the case before any money moves\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Troubleshooting" }),
    ).toHaveAttribute("href", "/help/troubleshooting");
  });

  it("says test money only on testnet", () => {
    render(<HomeFaq />);

    expect(
      screen.getByText("No. This demo uses test money only."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/real USDC/)).not.toBeInTheDocument();
  });

  it("says payments use real USDC on mainnet and never says test money", () => {
    mockEnv.network = "mainnet";
    const { container } = render(<HomeFaq />);

    expect(
      screen.getByText("Yes. Payments use real USDC on the Stellar mainnet."),
    ).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/test money/i);
  });
});
