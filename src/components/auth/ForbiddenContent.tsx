"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldX } from "lucide-react";

/** Paths the middleware rewrites to /403 for users without host access. */
const HOST_AREAS = ["/dashboard/hotels", "/dashboard/apartments"];

export const isHostArea = (pathname: string | null) =>
  !!pathname &&
  HOST_AREAS.some(
    (area) => pathname === area || pathname.startsWith(`${area}/`),
  );

// The middleware rewrites (not redirects) to /403: the server renders this
// page as /403 while the address bar keeps the page the user asked for. Read
// the browser's path after hydration so both renders agree.
const noop = () => () => {};
const browserPath = () => window.location.pathname;
const serverPath = () => null;

/**
 * Body of the 403 page: a host area gets an explanation and a way forward
 * instead of the bare message (#750).
 */
export function ForbiddenContent() {
  const pathname = useSyncExternalStore(noop, browserPath, serverPath);
  const hostArea = isHostArea(pathname);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <ShieldX className="h-16 w-16 text-orange-500" aria-hidden="true" />

      {hostArea ? (
        <div className="max-w-md space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            This area is for hosts
          </h1>
          <p className="text-muted-foreground">
            Listing and managing hotels and apartments needs a host account.
            Your account can book stays, message hosts and save places.
          </p>
          <p className="text-muted-foreground">
            <Link
              href="/help/host-guide"
              className="font-medium text-primary underline underline-offset-4"
            >
              How to get a host account
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Access denied</h1>
          <p className="text-muted-foreground">
            You don&apos;t have access to this page.
          </p>
        </div>
      )}

      <Link
        href="/dashboard"
        className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
      >
        Go to dashboard
      </Link>
    </main>
  );
}
