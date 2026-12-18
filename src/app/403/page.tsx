import type { Metadata } from "next";
import { ForbiddenContent } from "@/components/auth/ForbiddenContent";

export const metadata: Metadata = { title: "Access denied" };

/**
 * 403 – Forbidden
 *
 * Shown when the middleware rewrites to /403 because the authenticated user's
 * role does not satisfy the access requirement for the requested route
 * (e.g. a guest visiting a host-only area).
 */
export default function ForbiddenPage() {
  return <ForbiddenContent />;
}
