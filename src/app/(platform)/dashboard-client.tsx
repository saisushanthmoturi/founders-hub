"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Clock,
  Handshake,
  MapPin,
  Newspaper,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { SectionHeader } from "@/components/app/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { formatDateLabel, formatTimeLabel, getInitials } from "@/lib/utils";
import type { Founder, Startup, Internship, EventItem, NewsItem } from "@/lib/types";

interface DashboardClientProps {
  founders: Founder[];
  startups: Startup[];
  internships: Internship[];
  events: EventItem[];
  news: NewsItem[];
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardClient({
  founders,
  startups,
  internships,
  events,
  news,
}: DashboardClientProps) {
  const featuredFounder = founders[0];
  const trendingStartup = startups[0];
  const upcomingEvents = events.slice(0, 3);
  const latestInternships = internships.slice(0, 3);
  const mentorshipFounders = founders.filter((f) => f.mentorship);
  const officeHourFounders = founders.filter((f) => f.officeHours.length > 0);

  if (!featuredFounder || !trendingStartup) {
    return (
      <AnimatedPage>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <Rocket className="h-12 w-12 text-muted-foreground/40" />
          <h2 className="text-lg font-semibold">Setting up the network</h2>
          <p className="text-sm text-muted-foreground">
            No data found yet. Please seed your Supabase database or add founders and startups.
          </p>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <StaggerList>
        <div className="flex flex-col gap-8">
          {/* — Hero Greeting — */}
          <StaggerItem>
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">
                {getGreeting()}
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Discover founders, startups &amp; opportunities
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Your daily feed of what&apos;s happening across the CBIT startup ecosystem.
              </p>
            </div>
          </StaggerItem>

          {/* — Quick Stats — */}
          <StaggerItem>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Founders", value: founders.length, icon: Users, href: "/founders" },
                { label: "Startups", value: startups.length, icon: Rocket, href: "/startups" },
                { label: "Open roles", value: internships.length, icon: Briefcase, href: "/internships" },
                { label: "Events", value: events.length, icon: CalendarDays, href: "/events" },
              ].map((stat) => (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="surface glass-line flex items-center gap-3 rounded-[20px] p-4 transition hover:translate-y-[-1px] hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-soft-foreground">
                    <stat.icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-xl font-semibold tracking-tight">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </Link>
              ))}
            </div>
          </StaggerItem>

          {/* — Featured Founder — */}
          <StaggerItem>
            <SectionHeader title="Featured founder" href="/founders" />
            <Link
              href={`/founders/${featuredFounder.slug}`}
              className="surface glass-line mt-3 flex flex-col gap-4 rounded-[28px] p-6 transition hover:translate-y-[-2px] hover:shadow-lg sm:flex-row sm:items-center"
            >
              <Avatar className="h-20 w-20 rounded-3xl">
                <AvatarFallback className="rounded-3xl bg-accent text-xl font-bold text-accent-foreground">
                  {getInitials(featuredFounder.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold tracking-tight">
                      {featuredFounder.name}
                    </h3>
                    <Badge variant="accent">
                      <Sparkles className="mr-1 h-3 w-3" />
                      Featured
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {featuredFounder.title} at {featuredFounder.company} · Class of {featuredFounder.graduationYear}
                  </p>
                </div>
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {featuredFounder.bio}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{featuredFounder.industry}</Badge>
                  <Badge variant="outline">{featuredFounder.startupStage}</Badge>
                  {featuredFounder.hiring ? <Badge variant="success">Hiring</Badge> : null}
                  {featuredFounder.mentorship ? (
                    <Badge variant="accent">
                      <Handshake className="mr-1 h-3 w-3" />
                      Mentorship
                    </Badge>
                  ) : null}
                </div>
              </div>
              <ArrowUpRight className="hidden h-5 w-5 shrink-0 text-muted-foreground sm:block" />
            </Link>
          </StaggerItem>

          {/* — Trending Startup — */}
          <StaggerItem>
            <SectionHeader title="Trending startup" href="/startups" />
            <Link
              href={`/startups/${trendingStartup.slug}`}
              className="surface glass-line mt-3 flex flex-col gap-4 rounded-[28px] p-6 transition hover:translate-y-[-2px] hover:shadow-lg"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-soft text-lg font-bold text-soft-foreground">
                  {trendingStartup.name.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold tracking-tight">{trendingStartup.name}</h3>
                    <Badge variant="accent">
                      <TrendingUp className="mr-1 h-3 w-3" />
                      Trending
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {trendingStartup.shortDescription}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {trendingStartup.metrics.teamSize ? (
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5 text-center">
                    <p className="text-base font-semibold">{trendingStartup.metrics.teamSize}</p>
                    <p className="text-[10px] text-muted-foreground">Team</p>
                  </div>
                ) : null}
                {trendingStartup.metrics.activeUsers ? (
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5 text-center">
                    <p className="text-base font-semibold">{trendingStartup.metrics.activeUsers}</p>
                    <p className="text-[10px] text-muted-foreground">Users</p>
                  </div>
                ) : null}
                {trendingStartup.metrics.annualRevenue ? (
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5 text-center">
                    <p className="text-base font-semibold">{trendingStartup.metrics.annualRevenue}</p>
                    <p className="text-[10px] text-muted-foreground">Revenue</p>
                  </div>
                ) : null}
                {trendingStartup.metrics.raised ? (
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5 text-center">
                    <p className="text-base font-semibold">{trendingStartup.metrics.raised}</p>
                    <p className="text-[10px] text-muted-foreground">Raised</p>
                  </div>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {trendingStartup.techStack.slice(0, 5).map((tech) => (
                  <Badge key={tech} variant="outline" className="text-[10px]">
                    {tech}
                  </Badge>
                ))}
              </div>
            </Link>
          </StaggerItem>

          {/* — Upcoming Events — */}
          <StaggerItem>
            <SectionHeader title="Upcoming events" subtitle="Register before it fills up" href="/events" />
            <div className="scrollbar-hidden -mx-4 mt-3 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {upcomingEvents.map((event) => {
                const fillPercent = Math.round((event.registered / event.seats) * 100);
                return (
                  <div
                    key={event.id}
                    className="surface glass-line flex w-[300px] shrink-0 flex-col gap-3 rounded-[24px] p-5 sm:w-auto"
                  >
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          event.type === "Hackathon"
                            ? "warning"
                            : event.type === "Founder Talk"
                              ? "accent"
                              : "default"
                        }
                      >
                        {event.type}
                      </Badge>
                      <Badge variant="outline">{event.format}</Badge>
                    </div>
                    <h4 className="text-sm font-semibold leading-snug tracking-tight line-clamp-2">
                      {event.title}
                    </h4>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDateLabel(event.startAt, { weekday: "short", month: "short", day: "numeric" })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeLabel(event.startAt)}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>{event.registered}/{event.seats}</span>
                        <span>{fillPercent}%</span>
                      </div>
                      <Progress value={fillPercent} />
                    </div>
                  </div>
                );
              })}
            </div>
          </StaggerItem>

          {/* — Latest Hiring — */}
          <StaggerItem>
            <SectionHeader title="Latest hiring" subtitle="From CBIT-founded startups" href="/internships" />
            <div className="mt-3 flex flex-col gap-3">
              {latestInternships.map((intern) => (
                <Link
                  key={intern.id}
                  href="/internships"
                  className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px] hover:shadow-md"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-sm font-bold text-soft-foreground">
                    {intern.company.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{intern.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {intern.company} · {intern.stipend}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {intern.remote ? (
                      <Badge variant="success" className="text-[9px]">
                        <Wifi className="mr-1 h-2.5 w-2.5" />
                        Remote
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[9px]">
                        <MapPin className="mr-1 h-2.5 w-2.5" />
                        {intern.location}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </StaggerItem>

          {/* — Office Hours — */}
          <StaggerItem>
            <SectionHeader title="Office hours" subtitle="Book 1-on-1 time with founders" />
            <div className="scrollbar-hidden -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0">
              {officeHourFounders.slice(0, 4).map((founder) =>
                founder.officeHours.slice(0, 1).map((slot) => (
                  <div
                    key={slot.id}
                    className="surface glass-line flex w-[280px] shrink-0 flex-col gap-3 rounded-[20px] p-4 sm:w-auto"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-xl">
                        <AvatarFallback className="rounded-xl text-xs">
                          {getInitials(founder.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{founder.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{founder.company}</p>
                      </div>
                    </div>
                    <p className="text-sm font-medium">{slot.topic}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDateLabel(slot.date, { weekday: "short", month: "short", day: "numeric" })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeLabel(slot.date)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{slot.mode}</Badge>
                      <span className="text-xs text-muted-foreground">{slot.seatsLeft} seats left</span>
                    </div>
                  </div>
                )),
              )}
            </div>
          </StaggerItem>

          {/* — Mentorship Available — */}
          <StaggerItem>
            <SectionHeader title="Mentorship available" subtitle="Alumni founders open to mentoring" href="/founders" />
            <div className="scrollbar-hidden -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {mentorshipFounders.map((founder) => (
                <Link
                  key={founder.id}
                  href={`/founders/${founder.slug}`}
                  className="surface glass-line flex w-[220px] shrink-0 flex-col items-center gap-3 rounded-[20px] p-5 text-center transition hover:translate-y-[-1px] hover:shadow-md sm:w-auto sm:flex-1 sm:min-w-[180px]"
                >
                  <Avatar className="h-14 w-14 rounded-2xl">
                    <AvatarFallback className="rounded-2xl text-base font-semibold">
                      {getInitials(founder.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{founder.name}</p>
                    <p className="text-xs text-muted-foreground">{founder.company}</p>
                  </div>
                  <Badge variant="accent">
                    <Handshake className="mr-1 h-3 w-3" />
                    Mentorship
                  </Badge>
                </Link>
              ))}
            </div>
          </StaggerItem>

          {/* — Startup News — */}
          <StaggerItem>
            <SectionHeader title="Startup news" subtitle="From the CBIT ecosystem" />
            <div className="mt-3 flex flex-col gap-3">
              {news.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="surface glass-line flex items-start gap-4 rounded-[20px] p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-soft-foreground">
                    <Newspaper className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-snug line-clamp-2">
                      {item.headline}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.source} · {formatDateLabel(item.publishedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </StaggerItem>

          {/* — CTA — */}
          <StaggerItem>
            <div className="rounded-[28px] bg-soft p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">
                Want to get listed?
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                If you&apos;re a CBIT alumni founder, add your startup and start connecting with students.
              </p>
              <Button asChild className="mt-4">
                <Link href="/auth">
                  Join the network
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </StaggerItem>
        </div>
      </StaggerList>
    </AnimatedPage>
  );
}
