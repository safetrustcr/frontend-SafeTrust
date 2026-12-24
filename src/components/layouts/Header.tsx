"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { SearchHeader } from "@/features/listings";
import { useWallet } from "@/hooks/useWallet";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AccountMenuSkeleton } from "@/components/navigation/AccountMenuSkeleton";

/**
 * Code-split: the menu brings in the Radix dropdown and Firebase auth state,
 * which would otherwise land in the header's first-load JS and push the
 * marketing/app routes past their `scripts/route-budgets.js` budgets.
 */
const AccountMenu = dynamic(
  () =>
    import("@/components/navigation/AccountMenu").then(
      (mod) => mod.AccountMenu,
    ),
  { ssr: false, loading: () => <AccountMenuSkeleton /> },
);

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header = ({ onMenuClick }: HeaderProps) => {
  const router = useRouter();
  const { address: connectedAddress } = useWallet();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setSignedIn(user !== null);
    });
    return () => unsubscribe();
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex h-16 items-center gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={onMenuClick}
                aria-label="Toggle navigation menu"
              >
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>

              <Link
                href="/"
                className="flex min-w-0 shrink-0 items-center gap-2"
              >
                <Image
                  src="/img/logo.png"
                  alt="SafeTrust Logo"
                  width={40}
                  height={40}
                  priority
                  className="h-9 w-9 shrink-0 object-contain"
                />
                <span className="hidden truncate text-xl font-semibold text-foreground sm:block">
                  SafeTrust
                </span>
              </Link>
            </div>

            <div className="min-w-0 flex-1 max-w-2xl">
              <SearchHeader />
            </div>

            {/* Right: dashboard | bell | wallet | account menu — matching Figma order */}
            <div className="flex items-center gap-1 shrink-0 sm:gap-3">
              <div className="[&_svg]:hidden sm:[&_svg]:block">
                <ThemeToggle />
              </div>

              <Link
                href="/help"
                className="hidden rounded-full px-2 py-1 text-sm font-medium text-muted-foreground md:inline-flex transition-colors hover:bg-accent"
              >
                Help
              </Link>

              {signedIn ? (
                <Link
                  href="/dashboard"
                  className="hidden rounded-full px-2 py-1 text-sm font-medium text-muted-foreground md:inline-flex transition-colors hover:bg-accent"
                >
                  Dashboard
                </Link>
              ) : null}

              <button
                type="button"
                onClick={() => router.push("/dashboard/notifications")}
                className="p-2 rounded-full hover:bg-accent transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5 text-muted-foreground" />
              </button>

              {connectedAddress && (
                <span
                  data-testid="header-wallet-address"
                  title={connectedAddress}
                  className="hidden md:block text-xs font-mono text-muted-foreground"
                >
                  {connectedAddress.slice(0, 6)}…{connectedAddress.slice(-4)}
                </span>
              )}

              <AccountMenu />
            </div>
          </div>
        </div>
      </header>
      {/* Spacer div to prevent content from being hidden under fixed header */}
      <div className="h-16" />
    </>
  );
};

export default Header;
