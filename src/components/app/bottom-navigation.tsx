"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  CalendarDays,
  Home,
  Network,
  Rocket,
  UserRound,
  UsersRound,
} from "lucide-react";
import { motion } from "framer-motion";
import { navigationItems } from "@/lib/site";
import { cn } from "@/lib/utils";

const iconMap = {
  home: Home,
  users: UsersRound,
  rocket: Rocket,
  briefcase: BriefcaseBusiness,
  calendar: CalendarDays,
  user: UserRound,
  network: Network,
} as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 px-4 lg:hidden">
      <div className="surface glass-line mx-auto flex max-w-xl items-center justify-between rounded-[28px] px-2 py-2">
        {navigationItems.map((item) => {
          const Icon = iconMap[item.icon];
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[22px] px-2 py-2 text-[11px] font-medium transition-colors",
                active ? "text-accent-foreground" : "text-muted-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav"
                  className="absolute inset-0 rounded-[22px] bg-accent"
                  transition={{ type: "spring", stiffness: 280, damping: 26 }}
                />
              ) : null}
              <Icon className="relative z-10 h-5 w-5" />
              <span className="relative z-10 truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
