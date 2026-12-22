import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import {
  AGENT_PRICES,
  getAgentExampleTotalUsdc,
} from "@/features/agent-payments";
import AiAssistantPage, { metadata } from "./page";

// The shared header pulls Firebase auth state; the page test only needs the
// page's own content.
jest.mock("@/components/layouts/Header", () => ({
  __esModule: true,
  default: () => <header data-testid="site-header" />,
}));

// Keep the test isolated from the escrow feature's component graph while still
// proving the example timeline reuses the shared stepper.
jest.mock("@/features/escrow", () => ({
  ProcessStepper: () => <div data-testid="process-stepper" />,
}));

jest.mock("next/image", () => {
  const MockImage = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" {...props} />
  );
  MockImage.displayName = "MockImage";
  return { __esModule: true, default: MockImage };
});

describe("ai-assistant page", () => {
  it("sets the page title and description", () => {
    expect(metadata.title).toBe("Book with your AI assistant | SafeTrust");
    expect(String(metadata.description)).toMatch(/escrow/i);
  });

  it("renders the five price rows from the demo data", () => {
    render(<AiAssistantPage />);

    const table = screen.getByRole("table");
    const bodyRows = within(table).getAllByRole("row").slice(1);

    expect(AGENT_PRICES).toHaveLength(5);
    expect(bodyRows).toHaveLength(5);
    for (const price of AGENT_PRICES) {
      expect(
        within(table).getByRole("rowheader", { name: price.step }),
      ).toBeInTheDocument();
    }
  });

  it("shows the sub-cent check fee as 0.005 USDC, never 0.01", () => {
    render(<AiAssistantPage />);

    const row = screen
      .getByRole("rowheader", { name: "Check a property" })
      .closest("tr");
    expect(row).not.toBeNull();

    const cells = within(row as HTMLElement);
    expect(cells.getByText("0.005 USDC")).toBeInTheDocument();
    expect(cells.queryByText("0.01 USDC")).toBeNull();
  });

  it("shows the worked-example total of 0.12 USDC, reusing ProcessStepper", () => {
    render(<AiAssistantPage />);

    expect(getAgentExampleTotalUsdc()).toBe("0.12");
    expect(screen.getByText(/Total fees: 0\.12 USDC/)).toBeInTheDocument();
    expect(screen.getByTestId("process-stepper")).toBeInTheDocument();
  });

  it("has no chat input or chat bubble", () => {
    const { container } = render(<AiAssistantPage />);

    expect(screen.queryByRole("textbox")).toBeNull();
    expect(container.querySelector("input, textarea")).toBeNull();
  });
});
