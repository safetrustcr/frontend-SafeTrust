"use client";

import { hasHostAccess } from "@/components/layouts/nav-items";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { DASHBOARD_LABEL, HOST_VIEW_LABEL } from "./DashboardLinkLabel";

export default function DashboardLinkLabelForUser() {
  const { user, loading } = useCurrentUser();
  return (
    <>
      {!loading && hasHostAccess(user?.roles)
        ? HOST_VIEW_LABEL
        : DASHBOARD_LABEL}
    </>
  );
}
