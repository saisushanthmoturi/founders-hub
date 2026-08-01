"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Wifi,
  Send,
  CheckCircle2,
  X,
  IndianRupee,
  Building2,
} from "lucide-react";
import type { Internship } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";
import { useAuth } from "@/lib/auth/context";

interface InternshipCardProps {
  internship: Internship;
  className?: string;
}

export function InternshipCard({ internship, className }: InternshipCardProps) {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/internships/${internship.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok) {
        setApplied(true);
      } else {
        setError(data.error || "Failed to submit application.");
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className={cn(
          "surface glass-line flex flex-col gap-4 rounded-[24px] p-5",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold tracking-tight">
              {internship.title}
            </h3>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Link
                href={`/startups/${internship.companySlug}`}
                className="font-medium text-foreground hover:text-accent transition-colors"
              >
                {internship.company}
              </Link>
              <span>·</span>
              <Link
                href={`/founders/${internship.founderSlug}`}
                className="hover:text-accent transition-colors"
              >
                {internship.founderName}
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-soft px-3 py-1.5 text-sm font-semibold text-soft-foreground">
            <IndianRupee className="h-3.5 w-3.5" />
            {internship.stipend.replace("₹", "")}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
          {internship.description}
        </p>

        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {internship.location}
          </span>
          {internship.remote ? (
            <span className="flex items-center gap-1.5 text-success">
              <Wifi className="h-3.5 w-3.5" />
              Remote
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              On-site
            </span>
          )}
          <span className="text-muted-foreground/60">
            Posted {formatDateLabel(internship.postedAt)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {internship.skills.map((skill) => (
            <Badge key={skill} variant="outline" className="text-[10px]">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Badge variant={internship.type === "Internship" ? "default" : "accent"}>
            {internship.type}
          </Badge>
          <div className="flex-1" />
          <Button size="sm" onClick={() => setShowModal(true)}>
            {applied ? (
              <>
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-success" />
                Applied
              </>
            ) : (
              <>
                Apply Now
                <Send className="ml-1.5 h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Interactive Application Modal */}
      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="surface glass-line w-full max-w-md rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{internship.title}</h3>
                <p className="text-xs text-muted-foreground">at {internship.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1 hover:bg-muted text-muted-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {applied ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
                <h4 className="text-base font-semibold">Application Submitted!</h4>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  Your application has been received by {internship.founderName} at {internship.company}. Track updates in your Profile.
                </p>
                <Button size="sm" onClick={() => setShowModal(false)} className="mt-2">
                  Done
                </Button>
              </div>
            ) : !user ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  You need to be signed in as a student to apply for roles.
                </p>
                <Button asChild size="sm">
                  <Link href="/auth">Sign In / Quick Demo Login</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="rounded-2xl bg-soft/50 p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applicant Name:</span>
                    <span className="font-medium">{user.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stipend:</span>
                    <span className="font-medium">{internship.stipend}</span>
                  </div>
                </div>

                {error ? (
                  <p className="text-xs text-danger font-medium bg-danger/10 p-2 rounded-xl">
                    {error}
                  </p>
                ) : null}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Submitting..." : "Confirm & Submit"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
