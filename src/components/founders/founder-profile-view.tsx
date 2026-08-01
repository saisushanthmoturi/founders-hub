"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Handshake,
  Landmark,
  Link2,
  MapPin,
  Newspaper,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { AnimatedPage, StaggerList, StaggerItem } from "@/components/app/animated-page";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatDateLabel, formatTimeLabel, getInitials } from "@/lib/utils";
import type { Founder } from "@/lib/types";
import { useAuth } from "@/lib/auth/context";

export function FounderProfileView({ founder }: { founder: Founder }) {
  const { user } = useAuth();
  const [showMentorshipModal, setShowMentorshipModal] = useState(false);
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [mentorshipSent, setMentorshipSent] = useState(false);
  const [mentorshipLoading, setMentorshipLoading] = useState(false);
  const [mentorshipError, setMentorshipError] = useState<string | null>(null);

  const [bookedSlots, setBookedSlots] = useState<Record<string, number>>({});
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const handleMentorshipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMentorshipError("Please sign in to request mentorship.");
      return;
    }

    setMentorshipLoading(true);
    setMentorshipError(null);

    try {
      const res = await fetch("/api/mentorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderSlug: founder.slug,
          topic,
          message,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMentorshipSent(true);
      } else {
        setMentorshipError(data.error || "Failed to submit mentorship request.");
      }
    } catch {
      setMentorshipError("Network error occurred.");
    } finally {
      setMentorshipLoading(false);
    }
  };

  const handleBookSlot = async (slotId: string, currentSeats: number) => {
    if (!user) {
      alert("Please sign in to book an office hour.");
      return;
    }

    setBookingLoading(slotId);
    try {
      const res = await fetch("/api/office-hours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId }),
      });
      const data = await res.json();
      if (res.ok) {
        setBookedSlots((prev) => ({
          ...prev,
          [slotId]: data.seatsLeft !== undefined ? data.seatsLeft : Math.max(0, currentSeats - 1),
        }));
      } else {
        alert(data.error || "Booking failed.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setBookingLoading(null);
    }
  };

  return (
    <AnimatedPage>
      <StaggerList>
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          {/* Back */}
          <StaggerItem>
            <Button asChild variant="ghost" size="sm" className="w-fit">
              <Link href="/founders">
                <ArrowLeft className="mr-2 h-4 w-4" />
                All founders
              </Link>
            </Button>
          </StaggerItem>

          {/* Header */}
          <StaggerItem>
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              <Avatar className="h-24 w-24 rounded-3xl">
                <AvatarFallback className="rounded-3xl bg-accent text-2xl font-bold text-accent-foreground">
                  {getInitials(founder.name)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight">{founder.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {founder.title} at{" "}
                  <Link
                    href={`/startups/${founder.companySlug}`}
                    className="font-medium text-foreground hover:text-accent transition-colors"
                  >
                    {founder.company}
                  </Link>
                </p>
                <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                  <Badge variant="outline">
                    <GraduationCap className="mr-1 h-3 w-3" />
                    Class of {founder.graduationYear}
                  </Badge>
                  <Badge variant="outline">
                    <MapPin className="mr-1 h-3 w-3" />
                    {founder.location}
                  </Badge>
                  <Badge variant="outline">{founder.industry}</Badge>
                  <Badge variant="outline">{founder.startupStage}</Badge>
                  {founder.hiring ? <Badge variant="success">Hiring</Badge> : null}
                  {founder.mentorship ? (
                    <Badge variant="accent">
                      <Handshake className="mr-1 h-3 w-3" />
                      Mentorship
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>
          </StaggerItem>

          {/* Bio */}
          <StaggerItem>
            <div className="surface glass-line rounded-[24px] p-5">
              <h2 className="text-base font-semibold tracking-tight">About</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {founder.bio}
              </p>
            </div>
          </StaggerItem>

          {/* Links & Action */}
          <StaggerItem>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary" size="sm">
                <a
                  href={founder.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Link2 className="mr-2 h-4 w-4" />
                  LinkedIn
                </a>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <a
                  href={founder.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Website
                </a>
              </Button>
              {founder.mentorship ? (
                <Button size="sm" onClick={() => setShowMentorshipModal(true)}>
                  <Handshake className="mr-2 h-4 w-4" />
                  Request mentorship
                </Button>
              ) : null}
            </div>
          </StaggerItem>

          {/* Journey */}
          <StaggerItem>
            <div className="surface glass-line rounded-[24px] p-5">
              <h2 className="text-base font-semibold tracking-tight">Journey</h2>
              <div className="mt-4 space-y-0">
                {founder.journey.map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="h-2.5 w-2.5 rounded-full bg-accent" />
                      {i < founder.journey.length - 1 ? (
                        <div className="w-px flex-1 bg-border" />
                      ) : null}
                    </div>
                    <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </StaggerItem>

          {/* Achievements */}
          <StaggerItem>
            <div className="surface glass-line rounded-[24px] p-5">
              <h2 className="text-base font-semibold tracking-tight">Achievements</h2>
              <div className="mt-3 flex flex-col gap-2">
                {founder.achievements.map((a, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="text-muted-foreground">{a}</span>
                  </div>
                ))}
              </div>
            </div>
          </StaggerItem>

          {/* Funding & Revenue */}
          <StaggerItem>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="surface glass-line rounded-[24px] p-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Landmark className="h-4 w-4" />
                  Funding
                </div>
                <p className="mt-2 text-xl font-semibold tracking-tight">
                  {founder.funding}
                </p>
              </div>
              {founder.revenue ? (
                <div className="surface glass-line rounded-[24px] p-5">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4" />
                    Revenue
                  </div>
                  <p className="mt-2 text-xl font-semibold tracking-tight">
                    {founder.revenue}
                  </p>
                </div>
              ) : null}
            </div>
          </StaggerItem>

          {/* Office Hours */}
          {founder.officeHours.length > 0 ? (
            <StaggerItem>
              <div className="surface glass-line rounded-[24px] p-5">
                <h2 className="text-base font-semibold tracking-tight">Office hours</h2>
                <div className="mt-4 flex flex-col gap-3">
                  {founder.officeHours.map((slot) => {
                    const remainingSeats =
                      bookedSlots[slot.id] !== undefined
                        ? bookedSlots[slot.id]
                        : slot.seatsLeft;
                    const isBooked = bookedSlots[slot.id] !== undefined;

                    return (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{slot.topic}</p>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" />
                              {formatDateLabel(slot.date, { weekday: "short", month: "short", day: "numeric" })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTimeLabel(slot.date)}
                            </span>
                            <Badge variant="outline" className="text-[10px]">{slot.mode}</Badge>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={isBooked ? "soft" : "default"}
                          disabled={bookingLoading === slot.id || remainingSeats <= 0}
                          onClick={() => handleBookSlot(slot.id, slot.seatsLeft)}
                        >
                          {bookingLoading === slot.id
                            ? "Booking..."
                            : isBooked
                              ? "Booked!"
                              : `Book · ${remainingSeats} left`}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </StaggerItem>
          ) : null}

          {/* Recent Posts */}
          {founder.recentPosts.length > 0 ? (
            <StaggerItem>
              <div className="surface glass-line rounded-[24px] p-5">
                <h2 className="text-base font-semibold tracking-tight">Recent posts</h2>
                <div className="mt-4 flex flex-col gap-4">
                  {founder.recentPosts.map((post, i) => (
                    <div key={i}>
                      {i > 0 ? <Separator className="mb-4" /> : null}
                      <div className="flex items-start gap-3">
                        <Newspaper className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-semibold leading-snug">{post.title}</p>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                            {post.excerpt}
                          </p>
                          <p className="mt-1.5 text-xs text-muted-foreground/60">
                            {formatDateLabel(post.publishedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </StaggerItem>
          ) : null}
        </div>
      </StaggerList>

      {/* Mentorship Request Modal */}
      {showMentorshipModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="surface glass-line w-full max-w-md rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Request Mentorship</h3>
                <p className="text-xs text-muted-foreground">with {founder.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMentorshipModal(false)}
                className="rounded-full p-1 hover:bg-muted text-muted-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {mentorshipSent ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
                <h4 className="text-base font-semibold">Mentorship Request Sent!</h4>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  {founder.name} has received your mentorship request regarding &quot;{topic}&quot;. You will be notified when they accept.
                </p>
                <Button size="sm" onClick={() => setShowMentorshipModal(false)} className="mt-2">
                  Done
                </Button>
              </div>
            ) : !user ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  You need to be signed in as a student to request mentorship.
                </p>
                <Button asChild size="sm">
                  <Link href="/auth">Sign In / Quick Demo Login</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleMentorshipSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Topic / Area of Guidance</label>
                  <Input
                    placeholder="e.g. Breaking into fintech as a student developer"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Brief Message (Optional)</label>
                  <textarea
                    rows={3}
                    placeholder="Describe what specific questions or guidance you are seeking..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-2xl border border-border bg-card p-3 text-xs outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                {mentorshipError ? (
                  <p className="text-xs text-danger font-medium bg-danger/10 p-2 rounded-xl">
                    {mentorshipError}
                  </p>
                ) : null}

                <div className="flex gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setShowMentorshipModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={mentorshipLoading}>
                    {mentorshipLoading ? "Sending..." : "Submit Request"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </AnimatedPage>
  );
}
