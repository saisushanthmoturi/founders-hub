import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  ExternalLink,
  Globe,
  MapPin,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getStartupBySlug, getFoundersByCompanySlug, getInternships } from "@/lib/firebase/fetchers";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StartupProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const startup = await getStartupBySlug(slug);

  if (!startup) {
    notFound();
  }

  const [foundersList, allInternships] = await Promise.all([
    getFoundersByCompanySlug(startup.slug),
    getInternships(),
  ]);
  const openRoles = allInternships.filter((i) => i.companySlug === startup.slug);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/startups">
          <ArrowLeft className="mr-2 h-4 w-4" />
          All startups
        </Link>
      </Button>

      {/* Header */}
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-soft text-2xl font-bold text-soft-foreground">
          {startup.name.slice(0, 2)}
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{startup.name}</h1>
          <p className="text-sm text-muted-foreground">{startup.shortDescription}</p>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <Badge variant="outline">
              <Briefcase className="mr-1 h-3 w-3" />
              {startup.industry}
            </Badge>
            <Badge variant="outline">{startup.fundingStage}</Badge>
            <Badge variant="outline">
              <Calendar className="mr-1 h-3 w-3" />
              Founded {startup.foundedYear}
            </Badge>
            <Badge variant="outline">
              <MapPin className="mr-1 h-3 w-3" />
              {startup.location}
            </Badge>
            {startup.hiring ? <Badge variant="success">Hiring</Badge> : null}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">About</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {startup.description}
        </p>
      </div>

      {/* Website link */}
      <Button asChild variant="secondary" size="sm" className="w-fit">
        <a href={startup.website} target="_blank" rel="noopener noreferrer">
          <Globe className="mr-2 h-4 w-4" />
          {startup.website.replace("https://", "")}
          <ExternalLink className="ml-2 h-3.5 w-3.5" />
        </a>
      </Button>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="surface glass-line rounded-[20px] p-4 text-center">
          <Users className="mx-auto h-4 w-4 text-muted-foreground" />
          <p className="mt-2 text-xl font-semibold">{startup.metrics.teamSize}</p>
          <p className="text-[10px] text-muted-foreground">Team size</p>
        </div>
        {startup.metrics.activeUsers ? (
          <div className="surface glass-line rounded-[20px] p-4 text-center">
            <TrendingUp className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-2 text-xl font-semibold">{startup.metrics.activeUsers}</p>
            <p className="text-[10px] text-muted-foreground">Active users</p>
          </div>
        ) : null}
        {startup.metrics.annualRevenue ? (
          <div className="surface glass-line rounded-[20px] p-4 text-center">
            <TrendingUp className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-2 text-xl font-semibold">{startup.metrics.annualRevenue}</p>
            <p className="text-[10px] text-muted-foreground">Revenue</p>
          </div>
        ) : null}
        {startup.metrics.raised ? (
          <div className="surface glass-line rounded-[20px] p-4 text-center">
            <Sparkles className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-2 text-xl font-semibold">{startup.metrics.raised}</p>
            <p className="text-[10px] text-muted-foreground">Raised</p>
          </div>
        ) : null}
      </div>

      {/* Tech Stack */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">Tech stack</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {startup.techStack.map((tech) => (
            <Badge key={tech} variant="outline">
              {tech}
            </Badge>
          ))}
        </div>
      </div>

      {/* Highlights */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">Highlights</h2>
        <div className="mt-3 flex flex-col gap-2">
          {startup.highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="text-muted-foreground">{h}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Founders */}
      {foundersList.length > 0 ? (
        <div className="surface glass-line rounded-[24px] p-5">
          <h2 className="text-base font-semibold tracking-tight">Founders</h2>
          <div className="mt-4 flex flex-col gap-3">
            {foundersList.map((f) => (
              <Link
                key={f.id}
                href={`/founders/${f.slug}`}
                className="flex items-center gap-4 rounded-2xl border border-border p-4 transition hover:bg-muted/50"
              >
                <Avatar className="h-12 w-12 rounded-xl">
                  <AvatarFallback className="rounded-xl text-sm">
                    {getInitials(f.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{f.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {f.title} · Class of {f.graduationYear}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {/* Open Roles */}
      {openRoles.length > 0 ? (
        <div className="surface glass-line rounded-[24px] p-5">
          <h2 className="text-base font-semibold tracking-tight">
            Open roles ({openRoles.length})
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {openRoles.map((role) => (
              <div
                key={role.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{role.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {role.stipend} · {role.location}
                    {role.remote ? " · Remote" : ""}
                  </p>
                </div>
                <Button size="sm" asChild>
                  <a href={role.applyUrl} target="_blank" rel="noopener noreferrer">
                    Apply
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
