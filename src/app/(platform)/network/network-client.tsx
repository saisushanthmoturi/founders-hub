"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Users,
  Briefcase,
  GraduationCap,
  Link2,
  Code2,
  ArrowUpRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";
import type { NetworkMember } from "@/lib/firebase/fetchers";

interface NetworkClientProps {
  members: NetworkMember[];
}

export function NetworkClient({ members }: NetworkClientProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "founders" | "students">("all");

  // Statistics
  const totalCount = members.length;
  const foundersCount = members.filter((m) => m.role === "FOUNDER").length;
  const studentsCount = members.filter((m) => m.role === "STUDENT").length;

  // Filter members based on tab and search query
  const filteredMembers = members.filter((member) => {
    // 1. Role tab filter
    if (activeTab === "founders" && member.role !== "FOUNDER") return false;
    if (activeTab === "students" && member.role !== "STUDENT") return false;

    // 2. Search query filter
    if (!search) return true;
    
    const query = search.toLowerCase();
    const nameMatch = member.name.toLowerCase().includes(query);
    const headlineMatch = member.headline?.toLowerCase().includes(query) || false;
    const companyMatch = member.company?.toLowerCase().includes(query) || false;
    const programMatch = member.program?.toLowerCase().includes(query) || false;
    const skillsMatch = member.skills?.some((s) => s.toLowerCase().includes(query)) || false;

    return nameMatch || headlineMatch || companyMatch || programMatch || skillsMatch;
  });

  return (
    <AnimatedPage>
      <div className="space-y-8 py-2">
        {/* Connection Stats banner */}
        <StaggerList>
          <StaggerItem>
            <div className="grid grid-cols-3 gap-4">
              <div className="surface glass-line rounded-[24px] p-5 text-center bg-card/20">
                <Users className="h-5 w-5 mx-auto text-accent mb-2" />
                <p className="text-3xl font-bold tracking-tight">{totalCount}</p>
                <p className="text-xs text-muted-foreground mt-1">Total Members</p>
              </div>
              <div className="surface glass-line rounded-[24px] p-5 text-center bg-card/20">
                <Briefcase className="h-5 w-5 mx-auto text-blue-500 mb-2" />
                <p className="text-3xl font-bold tracking-tight text-blue-500">{foundersCount}</p>
                <p className="text-xs text-muted-foreground mt-1">Founders</p>
              </div>
              <div className="surface glass-line rounded-[24px] p-5 text-center bg-card/20">
                <GraduationCap className="h-5 w-5 mx-auto text-purple-500 mb-2" />
                <p className="text-3xl font-bold tracking-tight text-purple-500">{studentsCount}</p>
                <p className="text-xs text-muted-foreground mt-1">Student Builders</p>
              </div>
            </div>
          </StaggerItem>

          {/* Search and Filters Section */}
          <StaggerItem>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Tabs */}
              <div className="flex rounded-2xl bg-muted p-1 sm:w-auto">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === "all"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All ({totalCount})
                </button>
                <button
                  onClick={() => setActiveTab("founders")}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === "founders"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Founders ({foundersCount})
                </button>
                <button
                  onClick={() => setActiveTab("students")}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === "students"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Students ({studentsCount})
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <input
                  type="text"
                  placeholder="Search by name, startup, skills, program..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-2xl border border-border/80 bg-background/50 py-2.5 pl-10 pr-4 text-xs outline-none transition-all placeholder:text-muted-foreground/50 focus:border-accent focus:bg-background focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>
          </StaggerItem>

          {/* Members Grid */}
          <StaggerItem>
            {filteredMembers.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredMembers.map((member) => {
                  const isFndr = member.role === "FOUNDER";
                  const isAdmin = member.role === "ADMIN";

                  return (
                    <div
                      key={member.id}
                      className="surface glass-line rounded-[24px] p-5 flex flex-col justify-between transition-transform hover:-translate-y-0.5 hover:shadow-lg bg-card/30 relative"
                    >
                      {/* Role indicator badge */}
                      <Badge
                        variant={isFndr ? "accent" : isAdmin ? "default" : "outline"}
                        className="absolute top-4 right-4 text-[9px] uppercase tracking-wider font-bold py-0.5"
                      >
                        {member.role}
                      </Badge>

                      <div className="space-y-4">
                        {/* Member Details */}
                        <div className="flex gap-4">
                          <Avatar className="h-12 w-12 rounded-2xl border border-border/60">
                            <AvatarFallback className="rounded-2xl bg-accent text-sm font-bold text-accent-foreground">
                              {getInitials(member.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="space-y-0.5 min-w-0 pr-10">
                            <h3 className="text-sm font-semibold truncate text-foreground">{member.name}</h3>
                            
                            {/* Role Subtitle */}
                            {isFndr ? (
                              <p className="text-xs text-blue-500 font-medium truncate">
                                Founder at {member.company || "Stealth Startup"}
                              </p>
                            ) : isAdmin ? (
                              <p className="text-xs text-danger font-medium truncate">
                                Platform Administrator
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground font-medium truncate">
                                {member.program || "Student"} · {member.year || "CBIT"}
                              </p>
                            )}

                            {member.headline && (
                              <p className="text-[11px] leading-relaxed text-muted-foreground/80 line-clamp-2 pt-1 font-normal">
                                {member.headline}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Skills badges */}
                        {member.skills && member.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {member.skills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="outline" className="text-[9px] py-0 px-2 font-normal">
                                {skill}
                              </Badge>
                            ))}
                            {member.skills.length > 3 && (
                              <Badge variant="outline" className="text-[9px] py-0 px-1.5 font-normal text-muted-foreground">
                                +{member.skills.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer Socials & View Button */}
                      <div className="mt-5 flex items-center justify-between border-t border-border/30 pt-3">
                        <div className="flex gap-2">
                          {member.linkedin && (
                            <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-[#0077b5] transition-colors p-1"
                            >
                              <Link2 className="h-4 w-4" />
                            </a>
                          )}
                          {member.github && (
                            <a
                              href={member.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-foreground transition-colors p-1"
                            >
                              <Code2 className="h-4 w-4" />
                            </a>
                          )}
                        </div>

                        {isFndr && member.companySlug ? (
                          <Button asChild variant="soft" size="sm" className="rounded-xl text-[11px] h-7 px-3.5 gap-1">
                            <Link href={`/founders/${member.companySlug}`}>
                              View Startup <ExternalLink className="h-3 w-3" />
                            </Link>
                          </Button>
                        ) : (
                          <span className="text-[10px] text-muted-foreground/40 italic select-none">
                            CBIT Network
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="surface glass-line rounded-[24px] py-16 text-center space-y-3">
                <Users className="h-10 w-10 text-muted-foreground/30 mx-auto" />
                <h3 className="text-base font-semibold">No Members Found</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  Try adjusting your search criteria or switching filter tabs.
                </p>
              </div>
            )}
          </StaggerItem>
        </StaggerList>
      </div>
    </AnimatedPage>
  );
}
