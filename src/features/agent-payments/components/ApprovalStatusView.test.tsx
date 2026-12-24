import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApprovalStatusView } from "./ApprovalStatusView";
import {
  DEMO_APPROVE_DELAY_MS,
  DEMO_REPLAY_WINDOW_MS,
  useApprovalDemo,
} from "../hooks/useApprovalDemo";
import {
  DEMO_APPROVAL_ID,
  DEMO_EXPIRED_APPROVAL_ID,
  getDemoApprovalRequest,
} from "../data/demo";
import type { ApprovalRequest } from "../model/types";

const PAYER_WALLET = "GB5Z7CE4Z6PERXJQQ5HNVQ3TP3ZGLP6SEI3QE3KHFNWZDHC5VWKVZX7X";

const baseRequest = (
  overrides: Partial<ApprovalRequest> = {},
): ApprovalRequest => ({
  id: "approval-test",
  status: "pending",
  reservationId: "res-test-817",
  apartment: {
    id: "demo-apartment-villa-arenal-vista",
    name: "Villa Arenal Vista",
    location: "La Fortuna, Alajuela",
    imageUrl: "/img/hotel/hotel1.jpg",
  },
  checkIn: "2027-01-14T15:00:00Z",
  checkOut: "2027-01-17T11:00:00Z",
  deposit: "45.00",
  remaining: "105.00",
  total: "150.00",
  currency: "USDC",
  createdAt: new Date(Date.now() - 60_000).toISOString(),
  expiresAt: new Date(Date.now() + 14 * 60_000).toISOString(),
  ...overrides,
});

describe("ApprovalStatusView", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it("shows the deposit, the stay dates and the amounts before anything is approved", () => {
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    expect(
      screen.getByRole("heading", {
        name: /your assistant wants to reserve villa arenal vista/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Villa Arenal Vista")).toBeInTheDocument();
    expect(screen.getByText(/Jan 14 to Jan 17/)).toBeInTheDocument();
    expect(screen.getByText(/3 nights/)).toBeInTheDocument();
    expect(screen.getByText("45.00 USDC")).toBeInTheDocument();
    expect(screen.getByText("105.00 USDC")).toBeInTheDocument();
    expect(screen.getByText("150.00 USDC")).toBeInTheDocument();
    // Nothing claims a settlement happened while the request is pending.
    expect(screen.queryByText(/demo only/i)).not.toBeInTheDocument();
  });

  it("explains the escrow and links the fee breakdown from the card", () => {
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    expect(
      screen.getByText(
        /the deposit goes into escrow\. the host gets it after the stay is approved\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /how fees work/i }),
    ).toBeInTheDocument();
  });

  it("counts down to the expiry instead of printing a static deadline", () => {
    render(
      <ApprovalStatusView
        request={baseRequest({
          expiresAt: new Date(Date.now() + 90_000).toISOString(),
        })}
        payerWallet={PAYER_WALLET}
      />,
    );

    expect(screen.getByText(/expires in 1:30/i)).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(screen.getByText(/expires in 1:00/i)).toBeInTheDocument();
  });

  it("moves from pending to approving to approved when the deposit is approved", async () => {
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await act(async () => {
      screen.getByRole("button", { name: /approve deposit/i }).click();
    });

    // The waiting state is the demo's own, not the escrow wallet state.
    expect(
      screen.getByText(/approving the deposit \(demo\)/i),
    ).toBeInTheDocument();
    // The waiting state must not claim a wallet signature happened.
    expect(screen.getByText(/no wallet is connected/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /approve deposit/i }),
    ).not.toBeInTheDocument();

    await act(async () => {
      jest.advanceTimersByTime(DEMO_APPROVE_DELAY_MS);
    });

    expect(
      screen.getByText(
        /deposit approved\. your assistant can finish the booking\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /go to the booking/i }),
    ).toHaveAttribute("href", "/dashboard/escrow/res-test-817");
    expect(
      screen.queryByText(/approving the deposit \(demo\)/i),
    ).not.toBeInTheDocument();
  });

  it("cannot approve the same request twice", async () => {
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await act(async () => {
      screen.getByRole("button", { name: /approve deposit/i }).click();
      jest.advanceTimersByTime(DEMO_APPROVE_DELAY_MS);
    });

    expect(
      screen.queryByRole("button", { name: /approve deposit/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^decline$/i }),
    ).not.toBeInTheDocument();
  });

  it("does not approve when the window closes during the waiting state", async () => {
    render(
      <ApprovalStatusView
        request={baseRequest({
          expiresAt: new Date(Date.now() + 1_000).toISOString(),
        })}
        payerWallet={PAYER_WALLET}
      />,
    );

    await act(async () => {
      screen.getByRole("button", { name: /approve deposit/i }).click();
    });
    expect(
      screen.getByText(/approving the deposit \(demo\)/i),
    ).toBeInTheDocument();

    // The demo pause outlasts the window, so the timer has to re-check it.
    await act(async () => {
      jest.advanceTimersByTime(DEMO_APPROVE_DELAY_MS + 1_000);
    });

    expect(screen.queryByText(/deposit approved/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /this request expired/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /approve deposit/i }),
    ).toBeDisabled();
  });

  it("asks for confirmation before declining and leaves the request alone when kept", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await user.click(screen.getByRole("button", { name: /^decline$/i }));

    expect(
      screen.getByRole("dialog", { name: /decline this request\?/i }),
    ).toBeInTheDocument();
    // The reason box is honest about the demo never sending it.
    expect(
      screen.getByText(/the reason stays in this browser/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        /you declined\. your assistant will not book this stay\./i,
      ),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /keep request/i }));

    expect(
      screen.queryByRole("dialog", { name: /decline this request\?/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /approve deposit/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^decline$/i })).toHaveFocus();
  });

  it("declines only after the confirm button inside the dialog is pressed", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await user.click(screen.getByRole("button", { name: /^decline$/i }));
    await user.click(screen.getByRole("button", { name: /decline request/i }));

    expect(
      screen.getByText(
        /you declined\. your assistant will not book this stay\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /approve deposit/i }),
    ).not.toBeInTheDocument();
  });

  it("disables approving once the window has closed", () => {
    render(
      <ApprovalStatusView
        request={baseRequest({
          expiresAt: new Date(Date.now() - 60_000).toISOString(),
        })}
        payerWallet={PAYER_WALLET}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /this request expired/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /approve deposit/i }),
    ).toBeDisabled();
    expect(
      screen.getByText(/expired requests cannot be approved/i),
    ).toBeInTheDocument();
    // Declining is still allowed: the guest may want to close it out.
    expect(screen.getByRole("button", { name: /^decline$/i })).toBeEnabled();
  });

  it("moves focus to the expired note when an approval attempt ends past the deadline", async () => {
    render(
      <ApprovalStatusView
        request={baseRequest({
          expiresAt: new Date(Date.now() + 1_000).toISOString(),
        })}
        payerWallet={PAYER_WALLET}
      />,
    );

    await act(async () => {
      screen.getByRole("button", { name: /approve deposit/i }).click();
    });

    // The waiting state removed both buttons; the window closes mid-pause.
    await act(async () => {
      jest.advanceTimersByTime(DEMO_APPROVE_DELAY_MS + 1_000);
    });

    expect(
      screen.getByText(/expired requests cannot be approved/i),
    ).toHaveFocus();
  });

  it("moves focus to the outcome once a decline is confirmed", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await user.click(screen.getByRole("button", { name: /^decline$/i }));
    await user.click(screen.getByRole("button", { name: /decline request/i }));

    // The Decline button is gone; focus has to land on the message that
    // replaced it.
    const outcome = screen
      .getByText(/you declined\. your assistant will not book this stay\./i)
      .closest('[role="status"]');
    expect(outcome).toHaveFocus();
  });
  it("moves focus back to Approve when the demo is replayed", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <ApprovalStatusView request={baseRequest()} payerWallet={PAYER_WALLET} />,
    );

    await act(async () => {
      screen.getByRole("button", { name: /approve deposit/i }).click();
      jest.advanceTimersByTime(DEMO_APPROVE_DELAY_MS);
    });

    // The replay button removes itself, so focus has to return to the card.
    await user.click(
      screen.getByRole("button", { name: /run the demo again/i }),
    );

    expect(
      screen.getByRole("button", { name: /approve deposit/i }),
    ).toHaveFocus();
  });
});

describe("useApprovalDemo", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it("refuses to approve when the deadline passed before the click landed", () => {
    const expiresAt = new Date(Date.now() + 2_000).toISOString();
    const { result } = renderHook(() =>
      useApprovalDemo(baseRequest({ expiresAt })),
    );

    act(() => {
      jest.advanceTimersByTime(2_500);
    });

    act(() => {
      result.current.approve();
    });

    expect(result.current.phase).toBe("pending");
    expect(result.current.isExpired).toBe(true);
    expect(result.current.canApprove).toBe(false);
  });

  it("restarts a terminal fixture as a pending demo with a fresh window", () => {
    const { result } = renderHook(() =>
      useApprovalDemo(
        baseRequest({
          status: "approved",
          expiresAt: new Date(Date.now() - 60_000).toISOString(),
        }),
      ),
    );

    expect(result.current.phase).toBe("approved");

    act(() => {
      result.current.reset();
    });

    expect(result.current.phase).toBe("pending");
    expect(result.current.isExpired).toBe(false);
    expect(result.current.canApprove).toBe(true);
    expect(result.current.remainingMs).toBe(DEMO_REPLAY_WINDOW_MS);
  });
});

describe("getDemoApprovalRequest", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("resolves the routes the PR documents, and nothing inherited", () => {
    expect(getDemoApprovalRequest("approval-817")).toMatchObject({
      id: DEMO_APPROVAL_ID,
      status: "pending",
    });
    expect(getDemoApprovalRequest("approval-817-expired")).toMatchObject({
      id: DEMO_EXPIRED_APPROVAL_ID,
      status: "expired",
    });
    expect(getDemoApprovalRequest("approval-817-nope")).toBeNull();
    expect(getDemoApprovalRequest("__proto__")).toBeNull();
    expect(getDemoApprovalRequest("constructor")).toBeNull();
  });

  it("mints the pending deadline from the clock at lookup time", () => {
    jest.useFakeTimers();

    jest.setSystemTime(new Date("2027-03-01T10:00:00Z"));
    expect(getDemoApprovalRequest(DEMO_APPROVAL_ID)?.expiresAt).toBe(
      "2027-03-01T10:15:00.000Z",
    );

    jest.setSystemTime(new Date("2027-03-01T12:30:00Z"));
    expect(getDemoApprovalRequest(DEMO_APPROVAL_ID)?.expiresAt).toBe(
      "2027-03-01T12:45:00.000Z",
    );
  });
});
