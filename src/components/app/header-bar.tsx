"use client";

import Link from "next/link";
import { Bell, LayoutGrid, LogIn, User } from "lucide-react";
import { usePathname } from "next/navigation";
import { pageTitles } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { useAuth } from "@/lib/auth/context";
import { getInitials } from "@/lib/utils";

function getPageTitle(pathname: string) {
  const exact = pageTitles.find(([route]) => route === pathname)?.[1];
  if (exact) {
    return exact;
  }

  if (pathname.startsWith("/founders/")) {
    return "Founder profile";
  }

  if (pathname.startsWith("/startups/")) {
    return "Startup profile";
  }

  return "Network";
}

function getFormattedDate() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

export function HeaderBar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-4 z-30">
      <div className="surface glass-line flex items-center justify-between rounded-[28px] px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-muted-foreground">
            <LayoutGrid className="h-3.5 w-3.5" />
            {getFormattedDate()}
          </div>
          <h2 className="mt-0.5 truncate text-xl font-semibold tracking-tight">
            {getPageTitle(pathname)}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          <Button asChild variant="secondary" size="icon">
            <Link href="/notifications" aria-label="Notifications">
              <Bell className="h-4.5 w-4.5" />
            </Link>
          </Button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link href={user.role === "ADMIN" ? "/admin" : "/profile"} title="Go to Dashboard">
                <Avatar className="h-9 w-9 rounded-xl border border-border hover:opacity-85 transition">
                  <AvatarFallback className="text-xs bg-accent text-accent-foreground font-semibold">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <Button 
                onClick={logout} 
                variant="ghost" 
                size="sm" 
                className="rounded-xl text-xs gap-1 text-muted-foreground hover:text-danger hover:bg-danger/5"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <Button asChild variant="soft" size="sm" className="rounded-2xl">
              <Link href="/auth">
                <LogIn className="mr-1.5 h-3.5 w-3.5" />
                Sign in
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
