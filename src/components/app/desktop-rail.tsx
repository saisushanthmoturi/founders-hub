"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Home,
  Network,
  Rocket,
  Sparkles,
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

export function DesktopRail() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[280px] shrink-0 lg:block">
      <div className="surface glass-line flex h-full flex-col rounded-[34px] p-5">
        <div className="space-y-2 px-2">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
            CBIT founder network
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Where students meet builders.
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Discover mentors, internships, office hours, and startup momentum
            across the CBIT ecosystem.
          </p>
        </div>

        <nav className="mt-8 flex flex-col gap-2">
          {navigationItems.map((item) => {
            const Icon = iconMap[item.icon];
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 rounded-[22px] px-4 py-3 text-sm font-medium transition-colors",
                  active ? "text-accent-foreground" : "text-foreground/80 hover:bg-muted/70",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="desktop-nav"
                    className="absolute inset-0 rounded-[22px] bg-accent"
                    transition={{ type: "spring", stiffness: 280, damping: 26 }}
                  />
                ) : null}
                <Icon className="relative z-10 h-5 w-5" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-[28px] bg-soft p-5 text-soft-foreground">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            Daily momentum
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight">18</p>
          <p className="mt-2 text-sm leading-6">
            verified founder touchpoints and live opportunities this week.
          </p>
          <Link
            href="/events"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium"
          >
            See live events
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
