"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Rocket,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface VerificationItem {
  id: string;
  name: string;
  type: string;
  status: string;
  submittedAt: string;
}

interface AdminClientProps {
  foundersCount: number;
  startupsCount: number;
  internshipsCount: number;
  eventsCount: number;
}

export function AdminClient({
  foundersCount,
  startupsCount,
  internshipsCount,
  eventsCount,
}: AdminClientProps) {
  const [queue, setQueue] = useState<VerificationItem[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const fetchQueue = async () => {
    try {
      const res = await fetch("/api/admin/verification");
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          setQueue(data.items);
        }
      }
    } catch {
      // fallback to empty
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleDecision = async (id: string, action: "APPROVED" | "REJECTED") => {
    setLoadingId(id);
    try {
      const res = await fetch("/api/admin/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.ok) {
        setQueue((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: action } : item)),
        );
      }
    } catch {
      alert("Failed to update status");
    } finally {
      setLoadingId(null);
    }
  };

  const stats = [
    {
      label: "Founders",
      value: foundersCount,
      icon: Users,
      href: "/founders",
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Startups",
      value: startupsCount,
      icon: Rocket,
      href: "/startups",
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      label: "Open roles",
      value: internshipsCount,
      icon: FileText,
      href: "/internships",
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    {
      label: "Events",
      value: eventsCount,
      icon: CalendarDays,
      href: "/events",
      color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
  ];

  const recentActivity = [
    { action: "Arjun Mehta updated StackPay profile", time: "2h ago" },
    { action: "New event created: Build for Bharat Hackathon", time: "6h ago" },
    { action: "Sneha Iyer posted 2 new internship roles", time: "1d ago" },
    { action: "MedTrack verification approved", time: "2d ago" },
    { action: "12 new student sign-ups this week", time: "3d ago" },
  ];

  const pendingCount = queue.filter((i) => i.status === "Pending").length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Admin dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Manage the CBIT Founder Network platform.
          </p>
        </div>
        <Badge variant="accent">
          <ShieldCheck className="mr-1 h-3 w-3" />
          Admin
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="surface glass-line flex flex-col gap-3 rounded-[20px] p-4 transition hover:translate-y-[-1px] hover:shadow-md"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
              <stat.icon className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">Quick actions</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: "Add founder", icon: Users },
            { label: "Add startup", icon: Rocket },
            { label: "Create event", icon: CalendarDays },
            { label: "Post internship", icon: FileText },
            { label: "View analytics", icon: BarChart3 },
            { label: "Generate report", icon: FileText },
          ].map((action) => (
            <button
              key={action.label}
              type="button"
              className="flex items-center gap-3 rounded-2xl border border-border p-3.5 text-sm font-medium transition hover:bg-muted/50"
            >
              <action.icon className="h-4 w-4 text-muted-foreground" />
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Queue */}
      <div className="surface glass-line rounded-[24px] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">
            Verification queue
          </h2>
          <Badge variant={pendingCount > 0 ? "warning" : "success"}>
            {pendingCount} pending
          </Badge>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {queue.length > 0 ? (
            queue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.type} · Submitted {typeof item.submittedAt === "string" ? item.submittedAt : "recently"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.status === "APPROVED" ? (
                    <Badge variant="success">Approved</Badge>
                  ) : item.status === "REJECTED" ? (
                    <Badge variant="outline" className="text-danger">Rejected</Badge>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="soft"
                        disabled={loadingId === item.id}
                        onClick={() => handleDecision(item.id, "APPROVED")}
                      >
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-success" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={loadingId === item.id}
                        onClick={() => handleDecision(item.id, "REJECTED")}
                      >
                        <XCircle className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No items in the verification queue.
            </p>
          )}
        </div>
      </div>

      {/* Platform Health */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">Platform health</h2>
        <div className="mt-4 space-y-4">
          {[
            { label: "Profile completion", value: 78 },
            { label: "Event registration rate", value: 72 },
            { label: "Mentorship match rate", value: 64 },
            { label: "Internship application rate", value: 85 },
          ].map((metric) => (
            <div key={metric.label} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{metric.label}</span>
                <span className="font-medium">{metric.value}%</span>
              </div>
              <Progress value={metric.value} />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="surface glass-line rounded-[24px] p-5">
        <h2 className="text-base font-semibold tracking-tight">Recent activity</h2>
        <div className="mt-4 flex flex-col gap-3">
          {recentActivity.map((item, i) => (
            <div key={i} className="flex items-start gap-3 text-sm">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground">{item.action}</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground/60">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
