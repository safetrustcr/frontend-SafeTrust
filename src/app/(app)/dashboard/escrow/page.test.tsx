import { redirect } from "next/navigation";
import MyBookingsPage from "./page";

let mockDemoMode = true;
jest.mock("@/config/env", () => ({
  clientEnv: {
    get NEXT_PUBLIC_DEMO_MODE() {
      return String(mockDemoMode);
    },
  },
}));
jest.mock("@/features/bookings", () => ({ MyBookings: () => null }));
jest.mock("next/navigation", () => ({ redirect: jest.fn() }));

describe("MyBookingsPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("shows the sample bookings in demo mode", () => {
    mockDemoMode = true;
    MyBookingsPage();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("never shows sample bookings outside demo mode", () => {
    mockDemoMode = false;
    MyBookingsPage();
    expect(redirect).toHaveBeenCalledWith("/dashboard/escrow-dashboard");
  });
});
