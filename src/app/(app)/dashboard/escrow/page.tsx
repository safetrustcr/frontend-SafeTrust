import { redirect } from "next/navigation";
import { MyBookings } from "@/features/bookings";
import { clientEnv } from "@/config/env";

export default function MyBookingsPage() {
  // MyBookings only has sample data. Outside demo mode, send people to the
  // dashboard that lists their real reservations.
  if (clientEnv.NEXT_PUBLIC_DEMO_MODE !== "true") {
    redirect("/dashboard/escrow-dashboard");
  }
  return <MyBookings />;
}
