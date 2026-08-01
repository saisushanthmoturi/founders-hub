"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Monitor,
  Users,
} from "lucide-react";
import { formatDateLabel, formatTimeLabel } from "@/lib/utils";
import type { EventItem } from "@/lib/types";
import { useAuth } from "@/lib/auth/context";

const typeColors: Record<string, "default" | "accent" | "success" | "warning" | "outline"> = {
  "Founder Talk": "accent",
  Hackathon: "warning",
  Workshop: "success",
  Networking: "default",
  "Office Hours": "outline",
};

interface EventCardProps {
  event: EventItem;
  className?: string;
}

export function EventCard({ event, className }: EventCardProps) {
  const { user } = useAuth();
  const [registered, setRegistered] = useState(false);
  const [registeredCount, setRegisteredCount] = useState(event.registered);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillPercent = Math.round((registeredCount / event.seats) * 100);

  const handleRegister = async () => {
    if (!user) {
      setError("Please sign in to register.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/events/${event.id}/register`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setRegistered(data.registered);
        setRegisteredCount(data.registeredCount);
      } else {
        setError(data.error || "Failed to update RSVP.");
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={cn(
        "surface glass-line flex flex-col gap-4 rounded-[24px] p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant={typeColors[event.type] ?? "default"}>
              {event.type}
            </Badge>
            <Badge variant="outline">{event.format}</Badge>
          </div>
          <h3 className="mt-2.5 text-base font-semibold tracking-tight leading-snug">
            {event.title}
          </h3>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
        {event.description}
      </p>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDateLabel(event.startAt, {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {formatTimeLabel(event.startAt)}
        </span>
        <span className="flex items-center gap-1.5">
          {event.format === "Remote" ? (
            <Monitor className="h-3.5 w-3.5" />
          ) : (
            <MapPin className="h-3.5 w-3.5" />
          )}
          {event.venue}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {event.tags.map((tag) => (
          <Badge key={tag} variant="outline" className="text-[10px]">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            {registeredCount}/{event.seats} registered
          </span>
          <span>{fillPercent}% full</span>
        </div>
        <Progress value={fillPercent} />
      </div>

      {error ? (
        <div className="flex items-center justify-between text-xs text-danger bg-danger/10 px-3 py-1.5 rounded-xl">
          <span>{error}</span>
          {!user ? (
            <Link href="/auth" className="underline font-semibold ml-2">
              Sign in
            </Link>
          ) : null}
        </div>
      ) : null}

      <Button
        size="sm"
        variant={registered ? "soft" : fillPercent >= 95 ? "secondary" : "default"}
        className="w-full"
        onClick={handleRegister}
        disabled={loading || (!registered && fillPercent >= 100)}
      >
        {loading ? (
          "Updating RSVP..."
        ) : registered ? (
          <>
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-success" />
            Registered (Click to cancel)
          </>
        ) : fillPercent >= 100 ? (
          "Fully booked"
        ) : fillPercent >= 95 ? (
          "Few seats left — Register"
        ) : (
          "Register"
        )}
      </Button>
    </div>
  );
}
