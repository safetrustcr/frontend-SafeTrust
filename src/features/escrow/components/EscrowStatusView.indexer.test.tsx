import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import { EscrowStatusView, escrowStatusFromIndexer } from "./EscrowStatusView";

const mockGetEscrowByContractIds = jest.fn();
jest.mock("@trustless-work/escrow", () => ({
  useGetEscrowFromIndexerByContractIds: () => ({
    getEscrowByContractIds: mockGetEscrowByContractIds,
  }),
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() }),
}));

const CONTRACT = `C${"A".repeat(55)}`;
const GUEST = `G${"B".repeat(55)}`;
const HOST = `G${"C".repeat(55)}`;
const PLATFORM = `G${"D".repeat(55)}`;

const funded = {
  title: "Casa Níspero: 3 nights",
  description: "Stay Dec 1, 2026 → Dec 4, 2026",
  amount: 450,
  balance: 450,
  flags: {},
  roles: {
    approver: GUEST,
    receiver: HOST,
    serviceProvider: HOST,
    platformAddress: PLATFORM,
  },
  trustline: { name: "USDC" },
};

describe("escrowStatusFromIndexer", () => {
  it("maps a funded escrow", () => {
    const data = escrowStatusFromIndexer(funded, CONTRACT);
    expect(data).toMatchObject({
      stayName: "Casa Níspero",
      stayDates: "Dec 1, 2026 → Dec 4, 2026",
      amountLocked: 450,
      currency: "USDC",
      status: "FUNDED",
      currentStep: 3,
      contractId: CONTRACT,
      isDemo: false,
    });
    expect(data.guestCount).toBeUndefined();
    expect(data.parties.guest.address).toBe(GUEST);
    expect(data.parties.host.address).toBe(HOST);
    expect(data.parties.platform.address).toBe(PLATFORM);
  });

  it.each([
    [{ balance: 0, flags: {} }, "PENDING", 2],
    [{ balance: 450, flags: { disputed: true } }, "DISPUTED", 3],
    [{ balance: 0, flags: { released: true } }, "COMPLETED", 4],
    [{ balance: 0, flags: { disputed: true, resolved: true } }, "COMPLETED", 4],
  ])("maps %o to %s", (overrides, status, step) => {
    const data = escrowStatusFromIndexer({ ...funded, ...overrides }, CONTRACT);
    expect(data.status).toBe(status);
    expect(data.currentStep).toBe(step);
  });

  it("prefers the listing's own name and photo", () => {
    const data = escrowStatusFromIndexer(funded, CONTRACT, {
      name: "Casa Níspero, Barrio Escalante",
      image: "/img/listings/1.webp",
    });
    expect(data.stayName).toBe("Casa Níspero, Barrio Escalante");
    expect(data.stayImage).toBe("/img/listings/1.webp");
  });
});

describe("EscrowStatusView with a real contract id", () => {
  beforeEach(() => mockGetEscrowByContractIds.mockReset());

  it("reads the escrow from the indexer, without a Demo badge", async () => {
    mockGetEscrowByContractIds.mockResolvedValue([funded]);
    render(<EscrowStatusView rentalId="1" escrowId={CONTRACT} />);

    expect(await screen.findByText("Casa Níspero")).toBeInTheDocument();
    expect(mockGetEscrowByContractIds).toHaveBeenCalledWith({
      contractIds: [CONTRACT],
    });
    expect(screen.queryByText("Demo")).not.toBeInTheDocument();
    expect(screen.queryByText("Guests")).not.toBeInTheDocument();
  });

  it("shows not found when the indexer has no such escrow", async () => {
    mockGetEscrowByContractIds.mockResolvedValue([]);
    render(<EscrowStatusView rentalId="1" escrowId={CONTRACT} />);
    expect(await screen.findByText("Escrow not found")).toBeInTheDocument();
  });

  it("shows the load error when the indexer fails", async () => {
    mockGetEscrowByContractIds.mockRejectedValue(new Error("network"));
    render(<EscrowStatusView rentalId="1" escrowId={CONTRACT} />);
    await waitFor(() =>
      expect(
        screen.getAllByText(/couldn.t load this escrow/i).length,
      ).toBeGreaterThan(0),
    );
  });
});
