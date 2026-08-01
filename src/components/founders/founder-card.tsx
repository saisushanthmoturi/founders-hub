import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { Briefcase, GraduationCap, Handshake, MapPin } from "lucide-react";
import type { Founder } from "@/lib/types";

interface FounderCardProps {
  founder: Founder;
  className?: string;
}

export function FounderCard({ founder, className }: FounderCardProps) {
  return (
    <Link
      href={`/founders/${founder.slug}`}
      className={cn(
        "surface glass-line group flex flex-col gap-4 rounded-[24px] p-5 transition-all hover:translate-y-[-2px] hover:shadow-lg",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 rounded-2xl">
          <AvatarFallback className="rounded-2xl bg-soft text-base font-semibold text-soft-foreground">
            {getInitials(founder.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight group-hover:text-accent transition-colors">
            {founder.name}
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {founder.title} at {founder.company}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <GraduationCap className="h-3.5 w-3.5" />
          {founder.graduationYear}
        </span>
        <span className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5" />
          {founder.industry}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {founder.location}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline">{founder.startupStage}</Badge>
        {founder.hiring ? (
          <Badge variant="success">Hiring</Badge>
        ) : null}
        {founder.mentorship ? (
          <Badge variant="accent">
            <Handshake className="mr-1 h-3 w-3" />
            Mentorship
          </Badge>
        ) : null}
      </div>
    </Link>
  );
}
