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
  ShieldCheck,
  Building,
  Calendar,
  Layers,
  Settings,
  Briefcase,
  ExternalLink,
  PlusCircle,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { getInitials } from "@/lib/utils";
import type { Startup } from "@/lib/types";
import type { UserProfileData } from "@/lib/firebase/fetchers";

const statusColors: Record<string, "default" | "accent" | "success" | "warning"> = {
  Pending: "default",
  Accepted: "success",
  Scheduled: "accent",
  Applied: "default",
  Interview: "warning",
  Shortlisted: "success",
};

interface ProfileClientProps {
  profile: UserProfileData | null;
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

  const isStudent = profile.role === "STUDENT";
  const isFounder = profile.role === "FOUNDER";
  const isAdmin = profile.role === "ADMIN";

  return (
    <AnimatedPage>
      <StaggerList>
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          {/* Main User Card Header */}
          <StaggerItem>
            <div className="flex flex-col items-center gap-5 text-center surface glass-line rounded-[28px] p-6 relative overflow-hidden bg-card/40">
              {/* Role Indicator Badge at top right */}
              <Badge variant="accent" className="absolute top-4 right-4 uppercase tracking-wider text-[9px] font-bold">
                {profile.role}
              </Badge>

              <Avatar className="h-24 w-24 rounded-3xl border border-border">
                <AvatarFallback className="rounded-3xl bg-accent text-2xl font-bold text-accent-foreground">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              
              <div className="space-y-1.5">
                <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
                
                {/* Dynamic Role Subtitles */}
                {isStudent && profile.program ? (
                  <p className="text-sm text-muted-foreground font-medium">
                    {profile.program} · {profile.year}
                  </p>
                ) : null}

                {isFounder && (profile.startup?.name || profile.founderProfile?.company) ? (
                  <p className="text-sm text-accent font-medium flex items-center justify-center gap-1.5">
                    <Building className="h-4 w-4" /> 
                    Founder of {profile.startup?.name || profile.founderProfile?.company}
                  </p>
                ) : null}

                {isAdmin && (
                  <p className="text-sm text-danger font-medium flex items-center justify-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-danger animate-pulse" /> 
                    System Administrator
                  </p>
                )}

                {profile.headline ? (
                  <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground pt-1">
                    {profile.headline}
                  </p>
                ) : null}
              </div>

              {/* Social and Resume Links */}
              <div className="flex gap-2">
                {profile.linkedIn ? (
                  <Button asChild variant="secondary" size="sm" className="rounded-xl">
                    <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer">
                      <Link2 className="mr-1.5 h-4 w-4" />
                      LinkedIn
                    </a>
                  </Button>
                ) : null}
                {profile.github ? (
                  <Button asChild variant="secondary" size="sm" className="rounded-xl">
                    <a href={profile.github} target="_blank" rel="noopener noreferrer">
                      <Code2 className="mr-1.5 h-4 w-4" />
                      GitHub
                    </a>
                  </Button>
                ) : null}
                {isStudent && profile.resumeUrl ? (
                  <Button asChild variant="secondary" size="sm" className="rounded-xl">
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

          {/* DYNAMIC DASHBOARDS BY ROLE */}
          <StaggerItem>
            {/* 1. ADMIN DASHBOARD */}
            {isAdmin && (
              <div className="flex flex-col gap-6">
                <div className="surface glass-line rounded-[24px] p-6 text-center space-y-4 bg-danger/5 border-danger/10">
                  <ShieldCheck className="h-12 w-12 text-danger mx-auto" />
                  <h2 className="text-lg font-semibold tracking-tight">Access Control &amp; System Health</h2>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                    You have administrative access to the platform. Click the button below to view user verifications, system statistics, startup approvals, and database settings.
                  </p>
                  <div className="pt-2">
                    <Button asChild className="rounded-xl px-6">
                      <Link href="/admin">
                        Go to Admin Dashboard <ArrowUpRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="surface glass-line rounded-[24px] p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Quick Information</h3>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4 text-sm pt-1">
                    <div>
                      <p className="text-xs text-muted-foreground">Admin Account</p>
                      <p className="font-medium mt-0.5">{profile.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email Address</p>
                      <p className="font-medium mt-0.5">{profile.email}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. FOUNDER DASHBOARD */}
            {isFounder && (
              <Tabs defaultValue="startup">
                <TabsList className="w-full rounded-2xl bg-muted p-1">
                  <TabsTrigger value="startup" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Building className="mr-1.5 h-3.5 w-3.5" />
                    My Startup
                  </TabsTrigger>
                  <TabsTrigger value="office-hours" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Calendar className="mr-1.5 h-3.5 w-3.5" />
                    Office Hours
                  </TabsTrigger>
                  <TabsTrigger value="mentorship" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Handshake className="mr-1.5 h-3.5 w-3.5" />
                    Requests
                  </TabsTrigger>
                </TabsList>

                {/* Founder Tab A: My Startup Profile */}
                <TabsContent value="startup" className="mt-4 space-y-6">
                  {profile.startup ? (
                    <div className="surface glass-line rounded-[24px] p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h2 className="text-xl font-bold tracking-tight">{profile.startup.name}</h2>
                          <p className="text-xs text-muted-foreground mt-0.5">{profile.startup.location} · Founded {profile.startup.foundedYear}</p>
                        </div>
                        <Badge variant="accent">{profile.startup.fundingStage} Stage</Badge>
                      </div>

                      {profile.startup.description && (
                        <div>
                          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">About</h3>
                          <p className="text-sm text-muted-foreground leading-relaxed mt-1">{profile.startup.description}</p>
                        </div>
                      )}

                      {profile.startup.techStack && profile.startup.techStack.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tech Stack</h3>
                          <div className="flex flex-wrap gap-1.5">
                            {profile.startup.techStack.map((tech: string) => (
                              <Badge key={tech} variant="outline" className="text-[10px] py-0.5">{tech}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {profile.startup.website && (
                        <div className="pt-2">
                          <Button asChild variant="secondary" size="sm" className="rounded-xl">
                            <a href={profile.startup.website} target="_blank" rel="noopener noreferrer">
                              Visit Website <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="surface glass-line rounded-[24px] p-6 text-center space-y-3">
                      <Briefcase className="h-10 w-10 text-muted-foreground/30 mx-auto" />
                      <h2 className="text-base font-semibold">No Startup Linked</h2>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        We couldn&apos;t find a startup details block for &quot;{profile.founderProfile?.company || "your startup"}&quot;. Complete your registration or contact admin to seed your startup profile.
                      </p>
                    </div>
                  )}
                </TabsContent>

                {/* Founder Tab B: Office Hours Management */}
                <TabsContent value="office-hours" className="mt-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Hosted Office Hours Slots</h2>
                    <Button size="sm" variant="default" className="rounded-lg text-[11px] h-7 gap-1 px-2.5 bg-accent text-accent-foreground hover:bg-accent-hover transition">
                      <PlusCircle className="h-3.5 w-3.5" /> Host Session
                    </Button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {profile.hostedOfficeHours && profile.hostedOfficeHours.length > 0 ? (
                      profile.hostedOfficeHours.map((slot: any) => (
                        <div key={slot.id} className="surface glass-line rounded-[20px] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold">{slot.topic || "General Discussion"}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(slot.date).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} · {slot.mode}
                            </p>
                          </div>
                          <Badge variant={slot.seatsLeft > 0 ? "success" : "default"}>
                            {slot.seatsLeft} Seats Left
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        You have not scheduled any office hour sessions yet.
                      </p>
                    )}
                  </div>
                </TabsContent>

                {/* Founder Tab C: Mentorship Requests Received */}
                <TabsContent value="mentorship" className="mt-4 space-y-4">
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Mentorship Inquiries from Students</h2>
                  
                  <div className="flex flex-col gap-3">
                    {profile.receivedMentorshipRequests && profile.receivedMentorshipRequests.length > 0 ? (
                      profile.receivedMentorshipRequests.map((req: any) => (
                        <div key={req.id} className="surface glass-line rounded-[20px] p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm font-semibold">{req.studentName}</p>
                              <p className="text-xs text-muted-foreground">{req.studentEmail}</p>
                            </div>
                            <Badge variant={statusColors[req.status] ?? "default"}>
                              {req.status}
                            </Badge>
                          </div>
                          <div className="text-xs bg-muted/30 p-2.5 rounded-xl border border-border/40">
                            <p className="font-semibold text-muted-foreground">Topic of Inquiry:</p>
                            <p className="mt-0.5 text-muted-foreground leading-relaxed">{req.topic}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        No mentorship requests received from students yet.
                      </p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            )}

            {/* 3. STUDENT DASHBOARD */}
            {isStudent && (
              <Tabs defaultValue="overview">
                <TabsList className="w-full rounded-2xl bg-muted p-1">
                  <TabsTrigger value="overview" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <User className="mr-1.5 h-3.5 w-3.5" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="applications" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Send className="mr-1.5 h-3.5 w-3.5" />
                    Applications
                  </TabsTrigger>
                  <TabsTrigger value="saved" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                    Saved
                  </TabsTrigger>
                  <TabsTrigger value="mentorship" className="flex-1 rounded-xl text-xs font-semibold py-2">
                    <Handshake className="mr-1.5 h-3.5 w-3.5" />
                    Mentorship
                  </TabsTrigger>
                </TabsList>

                {/* Overview */}
                <TabsContent value="overview" className="mt-4">
                  <div className="flex flex-col gap-6">
                    {/* Skills */}
                    {profile.skills && profile.skills.length > 0 ? (
                      <div className="surface glass-line rounded-[24px] p-5">
                        <h2 className="text-base font-semibold tracking-tight">Skills</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {profile.skills.map((skill: string) => (
                            <Badge key={skill} variant="outline">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Projects */}
                    {profile.projects && profile.projects.length > 0 ? (
                      <div className="surface glass-line rounded-[24px] p-5">
                        <h2 className="text-base font-semibold tracking-tight">Projects</h2>
                        <div className="mt-4 flex flex-col gap-4">
                          {profile.projects.map((project: any, i: number) => (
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
                    {profile.startupInterests && profile.startupInterests.length > 0 ? (
                      <div className="surface glass-line rounded-[24px] p-5">
                        <h2 className="text-base font-semibold tracking-tight">
                          Startup interests
                        </h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {profile.startupInterests.map((interest: string) => (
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
                <TabsContent value="applications" className="mt-4">
                  <div className="flex flex-col gap-3">
                    {profile.applications && profile.applications.length > 0 ? (
                      profile.applications.map((app: any, i: number) => (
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
                <TabsContent value="saved" className="mt-4">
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
                <TabsContent value="mentorship" className="mt-4">
                  <div className="flex flex-col gap-3">
                    {profile.mentorshipRequests && profile.mentorshipRequests.length > 0 ? (
                      profile.mentorshipRequests.map((req: any, i: number) => (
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
            )}
          </StaggerItem>
        </div>
      </StaggerList>
    </AnimatedPage>
  );
}
