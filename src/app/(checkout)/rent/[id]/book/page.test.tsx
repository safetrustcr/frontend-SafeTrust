import { render, screen } from "@testing-library/react";
import RentBookPage from "./page";

let mockDemoMode = false;
jest.mock("@/config/env", () => {
  const { clientEnv } = jest.requireActual("@/config/env");
  return {
    clientEnv: new Proxy(clientEnv, {
      get: (env, key) =>
        key === "NEXT_PUBLIC_DEMO_MODE" ? String(mockDemoMode) : env[key],
    }),
  };
});

jest.mock("@/features/escrow", () => ({
  demoReadinessFromQuery: () => undefined,
  RentBooking: ({
    initialCheckIn,
    initialCheckOut,
    initialGuestCount,
    feeOption,
  }: {
    initialCheckIn?: string;
    initialCheckOut?: string;
    initialGuestCount?: number;
    feeOption?: string;
  }) => (
    <div data-testid="booking-query" data-fee={feeOption ?? "configured"}>
      {initialCheckIn ?? "no check-in"}|{initialCheckOut ?? "no check-out"}|
      {initialGuestCount ?? "no guests"}
    </div>
  ),
}));

const params = Promise.resolve({ id: "1" });

describe("RentBookPage query values", () => {
  it("passes single date and guest values to the booking", async () => {
    const page = await RentBookPage({
      params,
      searchParams: Promise.resolve({
        checkIn: "2030-01-10",
        checkOut: "2030-01-12",
        adults: "2",
      }),
    });

    render(page);
    expect(screen.getByTestId("booking-query")).toHaveTextContent(
      "2030-01-10|2030-01-12|2",
    );
  });

  it("ignores repeated parameters instead of passing arrays to the picker", async () => {
    const page = await RentBookPage({
      params,
      searchParams: Promise.resolve({
        checkIn: ["2030-01-10", "2030-01-11"],
        checkOut: ["2030-01-12", "2030-01-13"],
        adults: ["2", "3"],
      }),
    });

    render(page);
    expect(screen.getByTestId("booking-query")).toHaveTextContent(
      "no check-in|no check-out|no guests",
    );
  });
});

describe("RentBookPage fee option", () => {
  it.each([
    [false, "configured"],
    [true, "host"],
  ])("with demo mode %s, ?feeOption=host gives %s", async (demo, expected) => {
    mockDemoMode = demo;
    const page = await RentBookPage({
      params,
      searchParams: Promise.resolve({ feeOption: "host" }),
    });

    render(page);
    expect(screen.getByTestId("booking-query")).toHaveAttribute(
      "data-fee",
      expected,
    );
  });
});
