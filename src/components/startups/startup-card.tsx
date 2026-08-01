import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Users } from "lucide-react";
import type { Startup } from "@/lib/types";

interface StartupCardProps {
  startup: Startup;
  className?: string;
}

export function StartupCard({ startup, className }: StartupCardProps) {
  return (
    <Link
      href={`/startups/${startup.slug}`}
      className={cn(
        "surface glass-line group flex flex-col gap-4 rounded-[24px] p-5 transition-all hover:translate-y-[-2px] hover:shadow-lg",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-soft text-lg font-bold text-soft-foreground">
          {startup.name.slice(0, 2)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight group-hover:text-accent transition-colors">
            {startup.name}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {startup.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5" />
          {startup.industry}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {startup.location}
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" />
          {startup.metrics.teamSize} people
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {startup.techStack.slice(0, 4).map((tech) => (
          <Badge key={tech} variant="outline" className="text-[10px]">
            {tech}
          </Badge>
        ))}
        {startup.techStack.length > 4 ? (
          <Badge variant="outline" className="text-[10px]">
            +{startup.techStack.length - 4}
          </Badge>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline">{startup.fundingStage}</Badge>
        {startup.hiring ? (
          <Badge variant="success">Hiring</Badge>
        ) : null}
        {startup.metrics.raised ? (
          <Badge variant="accent">{startup.metrics.raised} raised</Badge>
        ) : null}
      </div>
    </Link>
  );
}
