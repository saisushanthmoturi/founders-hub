"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FilterBar } from "@/components/app/filter-bar";
import { StartupCard } from "@/components/startups/startup-card";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import type { Startup } from "@/lib/types";

const industries = ["All", "Fintech", "Agritech", "Edtech", "Healthtech", "DevTools", "SaaS"];
const stages = ["All", "Pre-seed", "Seed", "Series A", "Profitable"];

export function StartupsClient({ startups }: { startups: Startup[] }) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All");
  const [stage, setStage] = useState("All");

  const filtered = useMemo(() => {
    return startups.filter((s) => {
      const matchesQuery =
        !query ||
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.description.toLowerCase().includes(query.toLowerCase()) ||
        s.industry.toLowerCase().includes(query.toLowerCase());

      const matchesIndustry = industry === "All" || s.industry === industry;
      const matchesStage = stage === "All" || s.fundingStage === stage;

      return matchesQuery && matchesIndustry && matchesStage;
    });
  }, [query, industry, stage, startups]);

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Startup radar</h1>
          <p className="text-sm text-muted-foreground">
            {startups.length} startups founded by CBIT alumni across industries.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search startups, industries, tech stacks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Industry
            </p>
            <FilterBar options={industries} selected={industry} onSelect={setIndustry} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Stage
            </p>
            <FilterBar options={stages} selected={stage} onSelect={setStage} />
          </div>
        </div>

        <StaggerList>
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((startup) => (
              <StaggerItem key={startup.id}>
                <StartupCard startup={startup} />
              </StaggerItem>
            ))}
          </div>
        </StaggerList>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Search className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No startups match your search. Try different filters.
            </p>
          </div>
        ) : null}
      </div>
    </AnimatedPage>
  );
}
