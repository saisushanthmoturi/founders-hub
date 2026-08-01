"use client";

import { useState, useMemo } from "react";
import { FilterBar } from "@/components/app/filter-bar";
import { EventCard } from "@/components/events/event-card";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { CalendarDays } from "lucide-react";
import type { EventItem } from "@/lib/types";

const eventTypes = ["All", "Founder Talk", "Hackathon", "Workshop", "Networking", "Office Hours"];

export function EventsClient({ events }: { events: EventItem[] }) {
  const [type, setType] = useState("All");

  const filtered = useMemo(() => {
    if (type === "All") return events;
    return events.filter((e) => e.type === type);
  }, [type, events]);

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Campus pulse</h1>
          <p className="text-sm text-muted-foreground">
            {events.length} events this month — talks, hackathons, workshops, and networking.
          </p>
        </div>

        <FilterBar options={eventTypes} selected={type} onSelect={setType} />

        <StaggerList>
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((event) => (
              <StaggerItem key={event.id}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </div>
        </StaggerList>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <CalendarDays className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No events in this category. Check back soon.
            </p>
          </div>
        ) : null}
      </div>
    </AnimatedPage>
  );
}
