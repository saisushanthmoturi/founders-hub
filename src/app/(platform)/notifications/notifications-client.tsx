"use client";

import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Handshake,
  MessageCircle,
  Rocket,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/lib/types";

const typeIcons: Record<string, React.ElementType> = {
  mentorship: Handshake,
  "office-hour": Clock,
  internship: BriefcaseBusiness,
  reply: MessageCircle,
  startup: Rocket,
  event: CalendarDays,
  application: CheckCircle2,
};

function timeAgo(dateStr: string) {
  const seconds = Math.floor(
    (new Date().getTime() - new Date(dateStr).getTime()) / 1000,
  );
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NotificationsClient({ notifications }: { notifications: NotificationItem[] }) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                : "You're all caught up"}
            </p>
          </div>
          {unreadCount > 0 ? (
            <Badge variant="accent">{unreadCount} new</Badge>
          ) : null}
        </div>

        <StaggerList>
          <div className="flex flex-col gap-2">
            {notifications.map((notif) => {
              const Icon = typeIcons[notif.type] ?? Bell;
              return (
                <StaggerItem key={notif.id}>
                  <div
                    className={cn(
                      "surface glass-line flex items-start gap-4 rounded-[20px] p-4 transition",
                      !notif.read && "border-accent/30 bg-soft/30",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        !notif.read
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm font-semibold leading-snug",
                            notif.read && "text-muted-foreground",
                          )}
                        >
                          {notif.title}
                        </p>
                        <span className="shrink-0 text-[10px] text-muted-foreground/60">
                          {timeAgo(notif.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                        {notif.detail}
                      </p>
                    </div>
                    {!notif.read ? (
                      <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                    ) : null}
                  </div>
                </StaggerItem>
              );
            })}
          </div>
        </StaggerList>

        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Bell className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No notifications yet. They&apos;ll appear here when you interact with the platform.
            </p>
          </div>
        ) : null}
      </div>
    </AnimatedPage>
  );
}
