"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Rocket,
  User,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Eye,
  EyeOff,
  Server,
  Database,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth/context";
import type { UserRole } from "@/lib/auth/session";

export default function AuthPage() {
  const router = useRouter();
  const { user, login, register, logout } = useAuth();
  
  // Auth Form State
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [showPassword, setShowPassword] = useState(false);
  
  // Role-Specific Fields
  const [program, setProgram] = useState("");
  const [year, setYear] = useState("");
  const [company, setCompany] = useState("");
  const [startupStage, setStartupStage] = useState("Idea");
  const [adminSecret, setAdminSecret] = useState("");
  
  // Default authentication source (Express Node.js / Supabase Backend)
  const authSource = "express-backend";
  
  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isRegister) {
        const extraFields = {
          program: role === "STUDENT" ? program : undefined,
          year: role === "STUDENT" ? year : undefined,
          company: role === "FOUNDER" ? company : undefined,
          startupStage: role === "FOUNDER" ? startupStage : undefined,
          adminSecret: role === "ADMIN" ? adminSecret : undefined,
        };

        const res = await register(email, password, name, role, extraFields);
        if (res.success) {
          setSuccessMsg("Account created successfully!");
          setTimeout(() => {
            router.push(role === "ADMIN" ? "/admin" : "/profile");
          }, 1000);
        } else {
          setError(res.error || "Registration failed.");
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          setSuccessMsg("Logged in successfully!");
          setTimeout(() => {
            router.push("/profile");
          }, 1000);
        } else {
          setError(res.error || "Invalid credentials.");
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the authentication server. Verify the server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-8 py-8 px-4 text-center">
      {/* Brand Header */}
      <div className="space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent text-accent-foreground shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/10 backdrop-blur-md">
          <Rocket className="h-7 w-7 text-accent-foreground animate-pulse" />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground flex items-center justify-center gap-1.5">
            <Sparkles className="h-3 w-3 text-accent" /> CBIT Founder Network
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {user ? "Session Active" : isRegister ? "Create your account" : "Sign in to your account"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {user
              ? `Logged in as ${user.name} (${user.role})`
              : "Discover CBIT startups, build teams, and engage with mentors."}
          </p>
        </div>
      </div>

      {user ? (
        // Active Session View
        <div className="surface glass-line w-full rounded-[28px] p-6 text-left space-y-4 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10 text-success border border-success/20">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-semibold">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant="accent" className="ml-auto px-3 py-1 font-semibold uppercase tracking-wider text-[10px]">
              {user.role}
            </Badge>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1 rounded-2xl"
              onClick={() => router.push(user.role === "ADMIN" ? "/admin" : "/profile")}
            >
              Go to {user.role === "ADMIN" ? "Admin Panel" : "Your Profile"}
            </Button>
            <Button variant="secondary" className="rounded-2xl" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      ) : (
        // Main Auth Form
        <div className="surface w-full rounded-[32px] p-6 sm:p-8 text-left shadow-2xl border border-white/5 bg-card/60 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-accent/5 rounded-full blur-3xl -z-10" />

          {/* Form Tabs */}
          <div className="grid grid-cols-2 gap-1 bg-muted p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => { setIsRegister(false); setError(null); setSuccessMsg(null); }}
              className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
                !isRegister
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsRegister(true); setError(null); setSuccessMsg(null); }}
              className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
                isRegister
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="w-full rounded-2xl bg-danger/10 border border-danger/20 p-3 text-xs text-danger mb-4">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="w-full rounded-2xl bg-success/10 border border-success/20 p-3 text-xs text-success mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 1. Register Mode: Select Role Cards */}
            {isRegister && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "STUDENT", label: "Student", desc: "Browse jobs/events", icon: GraduationCap },
                    { key: "FOUNDER", label: "Founder", desc: "Publish startup/roles", icon: Briefcase },
                    { key: "ADMIN", label: "Admin", desc: "Verify members", icon: ShieldCheck },
                  ].map((roleOpt) => {
                    const Icon = roleOpt.icon;
                    const isSelected = role === roleOpt.key;
                    return (
                      <button
                        key={roleOpt.key}
                        type="button"
                        onClick={() => setRole(roleOpt.key as UserRole)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-200 ${
                          isSelected
                            ? "border-accent bg-accent/5 text-foreground shadow-sm"
                            : "border-border bg-card/40 text-muted-foreground hover:border-border-hover"
                        }`}
                      >
                        <Icon className={`h-5 w-5 mb-1.5 ${isSelected ? "text-accent" : "text-muted-foreground"}`} />
                        <span className="text-xs font-bold">{roleOpt.label}</span>
                        <span className="text-[9px] text-muted-foreground mt-0.5 leading-tight hidden sm:block">{roleOpt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Full Name (Register Mode Only) */}
            {isRegister && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 rounded-xl bg-card/50"
                    required
                  />
                </div>
              </div>
            )}

            {/* 3. Base Email */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 rounded-xl bg-card/50"
                  required
                />
              </div>
            </div>

            {/* 4. Base Password */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 rounded-xl bg-card/50"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* 5. Conditional Input Fields depending on selected role */}
            {isRegister && role === "STUDENT" && (
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-muted/40 border border-border/30">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Branch/Program</label>
                  <Input
                    placeholder="e.g. CSE, IT"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="rounded-xl bg-card/60"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Current Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full h-10 rounded-xl border border-border bg-card/60 px-3 text-sm outline-none"
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>
            )}

            {isRegister && role === "FOUNDER" && (
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-muted/40 border border-border/30">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Startup Name</label>
                  <Input
                    placeholder="Startup/Company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="rounded-xl bg-card/60"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Startup Stage</label>
                  <select
                    value={startupStage}
                    onChange={(e) => setStartupStage(e.target.value)}
                    className="w-full h-10 rounded-xl border border-border bg-card/60 px-3 text-sm outline-none"
                    required
                  >
                    <option value="Idea">Idea</option>
                    <option value="Pre-seed">Pre-seed</option>
                    <option value="Seed">Seed</option>
                    <option value="Series A">Series A</option>
                    <option value="Profitable">Profitable</option>
                  </select>
                </div>
              </div>
            )}

            {isRegister && role === "ADMIN" && (
              <div className="p-3 rounded-2xl bg-accent/5 border border-accent/20">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Admin Security Token</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-accent/60" />
                  <Input
                    type="password"
                    placeholder="Enter admin registration secret"
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    className="pl-10 rounded-xl border-accent/30 bg-card/60"
                    required
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full rounded-2xl h-11 font-semibold" disabled={loading}>
              {loading ? "Processing credentials..." : isRegister ? "Create Professional Account" : "Sign In to Network"}
            </Button>
          </form>

        </div>
      )}

      {/* Footer Navigation */}
      <Button asChild variant="ghost" size="sm" className="rounded-xl">
        <Link href="/">
          <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
          Back to network feed
        </Link>
      </Button>
    </div>
  );
}
