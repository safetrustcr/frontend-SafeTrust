"use client";

import dynamic from "next/dynamic";

export const DASHBOARD_LABEL = "Go to dashboard";
export const HOST_VIEW_LABEL = "Switch to host view";

/**
 * Label for the dashboard link on public pages (/rent, /guest/suggestions):
 * "Switch to host view" for hosts and admins, "Go to dashboard" for everyone
 * else. Firebase auth loads lazily, like the header's account menu, so the
 * public bundle does not grow; until roles are known the label reads
 * "Go to dashboard", which is true for every user.
 */
export const DashboardLinkLabel = dynamic(
  () => import("./DashboardLinkLabelForUser"),
  { ssr: false, loading: () => <>{DASHBOARD_LABEL}</> },
);
