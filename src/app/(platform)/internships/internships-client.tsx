"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FilterBar } from "@/components/app/filter-bar";
import { InternshipCard } from "@/components/internships/internship-card";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import type { Internship } from "@/lib/types";

const locationFilters = ["All", "Remote", "Hyderabad", "Bangalore", "Mumbai"];
const typeFilters = ["All", "Internship", "Part-time"];

export function InternshipsClient({ internships }: { internships: Internship[] }) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("All");
  const [type, setType] = useState("All");

  const filtered = useMemo(() => {
    return internships.filter((i) => {
      const matchesQuery =
        !query ||
        i.title.toLowerCase().includes(query.toLowerCase()) ||
        i.company.toLowerCase().includes(query.toLowerCase()) ||
        i.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()));

      const matchesLocation =
        location === "All" ||
        (location === "Remote" ? i.remote : i.location === location);

      const matchesType = type === "All" || i.type === type;

      return matchesQuery && matchesLocation && matchesType;
    });
  }, [query, location, type, internships]);

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Open roles</h1>
          <p className="text-sm text-muted-foreground">
            {internships.length} positions at CBIT-founded startups. Apply directly.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search roles, companies, skills..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Location
            </p>
            <FilterBar options={locationFilters} selected={location} onSelect={setLocation} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Type
            </p>
            <FilterBar options={typeFilters} selected={type} onSelect={setType} />
          </div>
        </div>

        <StaggerList>
          <div className="flex flex-col gap-4">
            {filtered.map((internship) => (
              <StaggerItem key={internship.id}>
                <InternshipCard internship={internship} />
              </StaggerItem>
            ))}
          </div>
        </StaggerList>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Search className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No roles match your search. Try different filters.
            </p>
          </div>
        ) : null}
      </div>
    </AnimatedPage>
  );
}
