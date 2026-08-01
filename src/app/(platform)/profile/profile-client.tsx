"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Code,
  FileText,
  Code2,
  Handshake,
  Link2,
  LogIn,
  Send,
  User,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { getInitials } from "@/lib/utils";
import type { StudentProfile, Startup } from "@/lib/types";

const statusColors: Record<string, "default" | "accent" | "success" | "warning"> = {
  Pending: "default",
  Accepted: "success",
  Scheduled: "accent",
  Applied: "default",
  Interview: "warning",
  Shortlisted: "success",
};

interface ProfileClientProps {
  profile: StudentProfile | null;
  savedStartups: Startup[];
}

export function ProfileClient({ profile, savedStartups }: ProfileClientProps) {
  if (!profile) {
    return (
      <AnimatedPage>
        <div className="mx-auto flex max-w-lg flex-col items-center gap-6 py-20 text-center">
          <LogIn className="h-12 w-12 text-muted-foreground/40" />
          <h2 className="text-xl font-semibold">Sign in to view your profile</h2>
          <p className="text-sm text-muted-foreground">
            Create an account or sign in to access your profile, applications, and mentorship requests.
          </p>
          <Button asChild>
            <Link href="/auth">Sign In</Link>
          </Button>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <StaggerList>
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          {/* Header */}
          <StaggerItem>
            <div className="flex flex-col items-center gap-5 text-center">
              <Avatar className="h-24 w-24 rounded-3xl">
                <AvatarFallback className="rounded-3xl bg-accent text-2xl font-bold text-accent-foreground">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
                {profile.program ? (
                  <p className="text-sm text-muted-foreground">
                    {profile.program} · {profile.year}
                  </p>
                ) : null}
                {profile.headline ? (
                  <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {profile.headline}
                  </p>
                ) : null}
              </div>
              <div className="flex gap-2">
                {profile.linkedIn ? (
                  <Button asChild variant="secondary" size="sm">
                    <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer">
                      <Link2 className="mr-1.5 h-4 w-4" />
                      LinkedIn
                    </a>
                  </Button>
                ) : null}
                {profile.github ? (
                  <Button asChild variant="secondary" size="sm">
                    <a href={profile.github} target="_blank" rel="noopener noreferrer">
                      <Code2 className="mr-1.5 h-4 w-4" />
                      GitHub
                    </a>
                  </Button>
                ) : null}
                {profile.resumeUrl ? (
                  <Button asChild variant="secondary" size="sm">
                    <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                      <FileText className="mr-1.5 h-4 w-4" />
                      Resume
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </StaggerItem>

          {/* Theme Toggle (mobile) */}
          <StaggerItem>
            <div className="flex items-center justify-center sm:hidden">
              <ThemeToggle />
            </div>
          </StaggerItem>

          {/* Tabs */}
          <StaggerItem>
            <Tabs defaultValue="overview">
              <TabsList className="w-full">
                <TabsTrigger value="overview" className="flex-1">
                  <User className="mr-1.5 h-3.5 w-3.5" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="applications" className="flex-1">
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Applications
                </TabsTrigger>
                <TabsTrigger value="saved" className="flex-1">
                  <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                  Saved
                </TabsTrigger>
                <TabsTrigger value="mentorship" className="flex-1">
                  <Handshake className="mr-1.5 h-3.5 w-3.5" />
                  Mentorship
                </TabsTrigger>
              </TabsList>

              {/* Overview */}
              <TabsContent value="overview">
                <div className="flex flex-col gap-6">
                  {/* Skills */}
                  {profile.skills.length > 0 ? (
                    <div className="surface glass-line rounded-[24px] p-5">
                      <h2 className="text-base font-semibold tracking-tight">Skills</h2>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <Badge key={skill} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Projects */}
                  {profile.projects.length > 0 ? (
                    <div className="surface glass-line rounded-[24px] p-5">
                      <h2 className="text-base font-semibold tracking-tight">Projects</h2>
                      <div className="mt-4 flex flex-col gap-4">
                        {profile.projects.map((project, i) => (
                          <div key={i}>
                            {i > 0 ? <Separator className="mb-4" /> : null}
                            <div className="flex items-start gap-3">
                              <Code className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                              <div>
                                <p className="text-sm font-semibold">{project.name}</p>
                                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                                  {project.summary}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Interests */}
                  {profile.startupInterests.length > 0 ? (
                    <div className="surface glass-line rounded-[24px] p-5">
                      <h2 className="text-base font-semibold tracking-tight">
                        Startup interests
                      </h2>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {profile.startupInterests.map((interest) => (
                          <Badge key={interest} variant="accent">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </TabsContent>

              {/* Applications */}
              <TabsContent value="applications">
                <div className="flex flex-col gap-3">
                  {profile.applications.length > 0 ? (
                    profile.applications.map((app, i) => (
                      <div
                        key={i}
                        className="surface glass-line flex items-center justify-between gap-4 rounded-[20px] p-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{app.role}</p>
                          <p className="text-xs text-muted-foreground">{app.company}</p>
                        </div>
                        <Badge variant={statusColors[app.status] ?? "default"}>
                          {app.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No applications yet. Browse open roles to apply.
                    </p>
                  )}
                </div>
              </TabsContent>

              {/* Saved Startups */}
              <TabsContent value="saved">
                <div className="flex flex-col gap-3">
                  {savedStartups.length > 0 ? (
                    savedStartups.map((startup) => (
                      <Link
                        key={startup.id}
                        href={`/startups/${startup.slug}`}
                        className="surface glass-line flex items-center gap-4 rounded-[20px] p-4 transition hover:translate-y-[-1px] hover:shadow-md"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-sm font-bold text-soft-foreground">
                          {startup.name.slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{startup.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {startup.shortDescription}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No saved startups yet.
                    </p>
                  )}
                </div>
              </TabsContent>

              {/* Mentorship */}
              <TabsContent value="mentorship">
                <div className="flex flex-col gap-3">
                  {profile.mentorshipRequests.length > 0 ? (
                    profile.mentorshipRequests.map((req, i) => (
                      <div
                        key={i}
                        className="surface glass-line flex items-center justify-between gap-4 rounded-[20px] p-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{req.founder}</p>
                          <p className="text-xs text-muted-foreground">{req.topic}</p>
                        </div>
                        <Badge variant={statusColors[req.status] ?? "default"}>
                          {req.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No mentorship requests yet.
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </StaggerItem>
        </div>
      </StaggerList>
    </AnimatedPage>
  );
}
