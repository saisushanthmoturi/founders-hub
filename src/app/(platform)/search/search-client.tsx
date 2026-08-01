"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Search as SearchIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { getInitials, formatDateLabel } from "@/lib/utils";
import type { Founder, Startup, Internship, EventItem } from "@/lib/types";

interface SearchClientProps {
  founders: Founder[];
  startups: Startup[];
  internships: Internship[];
  events: EventItem[];
}

export function SearchClient({ founders, startups, internships, events }: SearchClientProps) {
  const [query, setQuery] = useState("");

  const filteredFounders = useMemo(() => {
    if (!query) return founders;
    const q = query.toLowerCase();
    return founders.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.company.toLowerCase().includes(q) ||
        f.industry.toLowerCase().includes(q),
    );
  }, [query, founders]);

  const filteredStartups = useMemo(() => {
    if (!query) return startups;
    const q = query.toLowerCase();
    return startups.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.industry.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q),
    );
  }, [query, startups]);

  const filteredInternships = useMemo(() => {
    if (!query) return internships;
    const q = query.toLowerCase();
    return internships.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.company.toLowerCase().includes(q) ||
        i.skills.some((s) => s.toLowerCase().includes(q)),
    );
  }, [query, internships]);

  const filteredEvents = useMemo(() => {
    if (!query) return events;
    const q = query.toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q) ||
        e.host.toLowerCase().includes(q),
    );
  }, [query, events]);

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Global search</h1>
          <p className="text-sm text-muted-foreground">
            Search across founders, startups, internships, and events.
          </p>
        </div>

        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Type to search everything..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11 text-base"
            autoFocus
          />
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="founders">Founders ({filteredFounders.length})</TabsTrigger>
            <TabsTrigger value="startups">Startups ({filteredStartups.length})</TabsTrigger>
            <TabsTrigger value="internships">Roles ({filteredInternships.length})</TabsTrigger>
            <TabsTrigger value="events">Events ({filteredEvents.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <StaggerList>
              <div className="flex flex-col gap-6">
                {filteredFounders.length > 0 ? (
                  <StaggerItem>
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Founders
                    </p>
                    <div className="flex flex-col gap-2">
                      {filteredFounders.slice(0, 3).map((f) => (
                        <Link key={f.id} href={`/founders/${f.slug}`} className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                          <Avatar className="h-10 w-10 rounded-xl"><AvatarFallback className="rounded-xl text-xs">{getInitials(f.name)}</AvatarFallback></Avatar>
                          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{f.name}</p><p className="truncate text-xs text-muted-foreground">{f.title} at {f.company}</p></div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      ))}
                    </div>
                  </StaggerItem>
                ) : null}

                {filteredStartups.length > 0 ? (
                  <StaggerItem>
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Startups</p>
                    <div className="flex flex-col gap-2">
                      {filteredStartups.slice(0, 3).map((s) => (
                        <Link key={s.id} href={`/startups/${s.slug}`} className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-sm font-bold text-soft-foreground">{s.name.slice(0, 2)}</div>
                          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{s.name}</p><p className="truncate text-xs text-muted-foreground">{s.shortDescription}</p></div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      ))}
                    </div>
                  </StaggerItem>
                ) : null}

                {filteredInternships.length > 0 ? (
                  <StaggerItem>
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Open roles</p>
                    <div className="flex flex-col gap-2">
                      {filteredInternships.slice(0, 3).map((i) => (
                        <Link key={i.id} href="/internships" className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-soft-foreground"><Briefcase className="h-4 w-4" /></div>
                          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{i.title}</p><p className="truncate text-xs text-muted-foreground">{i.company} · {i.stipend}</p></div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      ))}
                    </div>
                  </StaggerItem>
                ) : null}

                {filteredEvents.length > 0 ? (
                  <StaggerItem>
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Events</p>
                    <div className="flex flex-col gap-2">
                      {filteredEvents.slice(0, 3).map((e) => (
                        <Link key={e.id} href="/events" className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-soft-foreground"><CalendarDays className="h-4 w-4" /></div>
                          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{e.title}</p><p className="truncate text-xs text-muted-foreground">{e.type} · {formatDateLabel(e.startAt)}</p></div>
                          <Badge variant="outline" className="shrink-0 text-[10px]">{e.format}</Badge>
                        </Link>
                      ))}
                    </div>
                  </StaggerItem>
                ) : null}
              </div>
            </StaggerList>
          </TabsContent>

          <TabsContent value="founders">
            <div className="flex flex-col gap-2">
              {filteredFounders.map((f) => (
                <Link key={f.id} href={`/founders/${f.slug}`} className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                  <Avatar className="h-10 w-10 rounded-xl"><AvatarFallback className="rounded-xl text-xs">{getInitials(f.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{f.name}</p><p className="truncate text-xs text-muted-foreground">{f.title} at {f.company} · {f.industry}</p></div>
                  <div className="flex shrink-0 gap-1.5">
                    {f.hiring ? <Badge variant="success" className="text-[9px]">Hiring</Badge> : null}
                    {f.mentorship ? <Badge variant="accent" className="text-[9px]">Mentor</Badge> : null}
                  </div>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="startups">
            <div className="flex flex-col gap-2">
              {filteredStartups.map((s) => (
                <Link key={s.id} href={`/startups/${s.slug}`} className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-sm font-bold text-soft-foreground">{s.name.slice(0, 2)}</div>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{s.name}</p><p className="truncate text-xs text-muted-foreground">{s.industry} · {s.location}</p></div>
                  <Badge variant="outline" className="shrink-0 text-[9px]">{s.fundingStage}</Badge>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="internships">
            <div className="flex flex-col gap-2">
              {filteredInternships.map((i) => (
                <Link key={i.id} href="/internships" className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-soft-foreground"><Briefcase className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{i.title}</p><p className="truncate text-xs text-muted-foreground">{i.company} · {i.stipend} · {i.location}</p></div>
                  {i.remote ? <Badge variant="success" className="shrink-0 text-[9px]">Remote</Badge> : null}
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="events">
            <div className="flex flex-col gap-2">
              {filteredEvents.map((e) => (
                <Link key={e.id} href="/events" className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-soft-foreground"><CalendarDays className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{e.title}</p><p className="truncate text-xs text-muted-foreground">{e.type} · {e.host} · {formatDateLabel(e.startAt)}</p></div>
                  <Badge variant="outline" className="shrink-0 text-[10px]">{e.format}</Badge>
                </Link>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AnimatedPage>
  );
}
