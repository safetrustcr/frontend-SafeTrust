"use client";

import { cn } from "@/lib/utils";
import {
  Bell,
  Bot,
  Building2,
  Heart,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";

interface SideBarProps {
  className?: string;
  notificationCount?: number;
  isOpen?: boolean;
  onClose?: () => void;
  variant?: "drawer" | "permanent";
}

export function SideBar({
  className,
  notificationCount = 0,
  isOpen,
  onClose,
  variant = "permanent",
}: SideBarProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "fixed top-16 flex flex-col h-[calc(100vh-4rem)] bg-background border-r transition-all duration-300 z-40 dark:bg-gray-900 dark:border-gray-700",
        variant === "drawer"
          ? cn(
              "left-0 w-64 md:hidden transform",
              isOpen ? "translate-x-0" : "-translate-x-full",
            )
          : "hidden md:flex md:w-16 lg:w-48 left-0",
        className,
      )}
    >
      <div className="flex flex-1 flex-col items-start gap-4 py-4 px-2 lg:px-4">
        <Link
          href="/dashboard/escrow"
          className={cn(
            "flex items-center gap-2 p-2 rounded-lg transition-colors duration-200 w-full dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
            pathname === "/dashboard/escrow"
              ? "bg-accent text-accent-foreground dark:bg-gray-800 dark:text-white"
              : "hover:bg-accent",
          )}
        >
          <Shield className="w-6 h-6 dark:text-gray-400" />
          <span>Escrows</span>
        </Link>
        <Link
          href="/dashboard/escrow-dashboard"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors duration-200 w-full group relative dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
            pathname === "/dashboard/escrow-dashboard" &&
              "bg-accent font-medium dark:bg-gray-800 dark:text-white",
          )}
        >
          <Shield className="w-6 h-6 dark:text-gray-400" />
          <span className="md:hidden lg:block">Escrow Dashboard</span>
          <span className="hidden md:group-hover:block lg:group-hover:hidden absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs z-50 whitespace-nowrap">
            Escrow Dashboard
          </span>
        </Link>
        <Link
          href="/rent"
          onClick={onClose}
          aria-label="Rent"
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors duration-200 w-full group relative dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
            pathname === "/rent" &&
              "bg-accent font-medium dark:bg-gray-800 dark:text-white",
          )}
        >
          <Building2 className="w-6 h-6 shrink-0 dark:text-gray-400" />
          <span className="md:hidden lg:block">Rent</span>
          <span className="hidden md:group-hover:block lg:group-hover:hidden absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs z-50 whitespace-nowrap">
            Rent
          </span>
        </Link>
        <Link
          href="/notifications"
          onClick={onClose}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors duration-200 w-full relative group dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          <Bell className="w-6 h-6 shrink-0 dark:text-gray-400" />
          <span className="md:hidden lg:block">Notifications</span>
          {notificationCount > 0 && (
            <div className="ml-auto shrink-0 bg-blue-500 text-white rounded-full min-w-[18px] h-4.5 flex items-center justify-center text-[10px] font-bold px-1 dark:bg-blue-600">
              {notificationCount}
            </div>
          )}
          {/* Tooltip for rail mode */}
          <span className="hidden md:group-hover:block lg:group-hover:hidden absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs z-50 whitespace-nowrap">
            Notifications
          </span>
        </Link>
        <Link
          href="/dashboard/agent"
          onClick={onClose}
          aria-label="AI assistant"
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors duration-200 w-full group relative dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
            (pathname === "/dashboard/agent" ||
              pathname.startsWith("/dashboard/agent/")) &&
              "bg-blue-100 font-medium text-blue-900 dark:bg-gray-800 dark:text-white",
          )}
        >
          <Bot className="w-6 h-6 shrink-0 dark:text-gray-400" />
          <span className="md:hidden lg:block">AI assistant</span>
          <span className="hidden md:group-hover:block lg:group-hover:hidden absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs z-50 whitespace-nowrap">
            AI assistant
          </span>
        </Link>
        <Link
          href="/dashboard/favorites"
          onClick={onClose}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors duration-200 w-full group relative dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          <Heart className="w-6 h-6 shrink-0 dark:text-gray-400" />
          <span className="md:hidden lg:block">Favorite</span>
          {/* Tooltip for rail mode */}
          <span className="hidden md:group-hover:block lg:group-hover:hidden absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs z-50 whitespace-nowrap">
            Favorite
          </span>
        </Link>
        <Link
          href="/dashboard/users"
          className={cn(
            "flex items-center gap-2 p-2 rounded-lg hover:bg-accent transition-colors duration-200 w-full dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
            pathname === "/dashboard/users" &&
              "bg-accent font-medium dark:bg-gray-800 dark:text-white",
          )}
        >
          <Users className="w-6 h-6 dark:text-gray-400" />
          <span>Users</span>
        </Link>
      </div>
      <div className="mt-auto w-full px-2 pb-4 pt-4 lg:px-4">
        <LogoutButton />
      </div>
    </div>
  );
}