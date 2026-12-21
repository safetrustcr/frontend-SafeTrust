import type { LucideIcon } from "lucide-react";
import type { Role } from "@/hooks/useCurrentUser";
import {
  Bot,
  Bell,
  Building2,
  Home,
  Hotel,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  PlusSquare,
  Shield,
  User,
  Users,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Extra path prefixes that should also mark this item active. */
  matches?: string[];
  /** Paths that `matches` would catch but that belong to another nav context. */
  excludes?: RegExp[];
  badge?: "notifications" | "messages";
  /** Feature is a demo whose data is never stored. */
  demo?: boolean;
  /**
   * Only users with one of these roles see the item. Mirrors the middleware,
   * which stays the source of truth for access (#750).
   */
  roles?: readonly Role[];
};

/** Roles that may open the host areas (/dashboard/hotels, /dashboard/apartments). */
export const HOST_ROLES: readonly Role[] = ["host", "admin"];

/** Whether these roles include host access. `null` while auth is loading. */
export const hasHostAccess = (roles: readonly Role[] | null | undefined) =>
  !!roles && HOST_ROLES.some((role) => roles.includes(role));

/**
 * Whether a user with these roles may see the item. Pass `null` while auth is
 * loading: role-restricted items stay hidden, so they never flash in and out.
 */
export const canSee = (
  item: NavItem,
  roles: readonly Role[] | null | undefined,
) =>
  !item.roles || (!!roles && item.roles.some((role) => roles.includes(role)));

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard/escrow", label: "Escrows", icon: Shield },
  {
    href: "/dashboard/escrow-dashboard",
    label: "Escrow Dashboard",
    icon: LayoutDashboard,
  },
  { href: "/guest/suggestions", label: "Suggestions view", icon: Home },
  { href: "/rent", label: "Rent", icon: Home },
  {
    href: "/dashboard/hotels",
    label: "Hotels",
    icon: Hotel,
    matches: ["/dashboard/hotels/"],
    demo: true,
    roles: HOST_ROLES,
  },
  {
    href: "/dashboard/hotels/new",
    label: "New Hotel",
    icon: PlusCircle,
    demo: true,
    roles: HOST_ROLES,
  },
  {
    href: "/dashboard/notifications",
    label: "Notifications",
    icon: Bell,
    badge: "notifications",
  },
  {
    href: "/dashboard/messages",
    label: "Messages",
    icon: MessageSquare,
    badge: "messages",
    matches: ["/dashboard/messages/"],
  },
  { href: "/dashboard/agent", label: "AI assistant", icon: Bot },
  { href: "/dashboard/users", label: "Users", icon: Users },
  {
    href: "/dashboard/apartments",
    label: "My apartments",
    icon: Building2,
    matches: ["/dashboard/apartments/"],
    // Offers routes are shown as selected by the profile sidebar instead.
    excludes: [/\/offers(\/|$)/],
    roles: HOST_ROLES,
  },
  {
    href: "/dashboard/apartments/new",
    label: "New Apartment",
    icon: PlusSquare,
    roles: HOST_ROLES,
  },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export const isActive = (
  pathname: string,
  item: NavItem,
  items: NavItem[] = NAV_ITEMS,
) => {
  if (pathname === item.href) {
    return true;
  }
  const hasExactMatch = items.some((i) => i.href === pathname);
  if (hasExactMatch) {
    return false;
  }
  if ((item.excludes ?? []).some((re) => re.test(pathname))) {
    return false;
  }
  return (item.matches ?? []).some((p) => pathname.startsWith(p));
};
