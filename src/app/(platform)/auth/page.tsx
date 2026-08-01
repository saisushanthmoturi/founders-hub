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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth/context";
import type { UserRole } from "@/lib/auth/session";

export default function AuthPage() {
  const router = useRouter();
  const { user, login, register, logout } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (isRegister) {
      const res = await register(email, password, name, role);
      if (res.success) {
        router.push(role === "ADMIN" ? "/admin" : "/profile");
      } else {
        setError(res.error || "Registration failed.");
      }
    } else {
      const res = await login(email, password);
      if (res.success) {
        router.push("/profile");
      } else {
        setError(res.error || "Invalid credentials.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-8 py-6 text-center">
      {/* Brand */}
      <div className="space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent text-accent-foreground">
          <Rocket className="h-7 w-7" />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
            CBIT Founder Network
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {user ? "Your session is active" : "Sign in to your account"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {user
              ? `Logged in as ${user.name} (${user.role})`
              : "Sign in with your email and password to access the network."}
          </p>
        </div>
      </div>

      {user ? (
        <div className="surface glass-line w-full rounded-[28px] p-6 text-left space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-soft-foreground">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-base font-semibold">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant="accent" className="ml-auto">
              {user.role}
            </Badge>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1"
              onClick={() => router.push(user.role === "ADMIN" ? "/admin" : "/profile")}
            >
              Go to {user.role === "ADMIN" ? "Admin" : "Profile"}
            </Button>
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      ) : (
        <>
          {error ? (
            <div className="w-full rounded-2xl bg-danger/10 p-3 text-xs text-danger">
              {error}
            </div>
          ) : null}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-3 text-left">
            {isRegister ? (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {isRegister ? (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-2xl border border-border bg-card px-3 py-2.5 text-sm outline-none"
                >
                  <option value="STUDENT">Student</option>
                  <option value="FOUNDER">Founder</option>
                </select>
              </div>
            ) : null}

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? "Processing..." : isRegister ? "Create Account" : "Sign In"}
            </Button>

            <p className="text-center text-xs text-muted-foreground pt-2">
              {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-accent underline font-medium"
              >
                {isRegister ? "Sign In" : "Register"}
              </button>
            </p>
          </form>
        </>
      )}

      {/* Back Link */}
      <Button asChild variant="ghost" size="sm">
        <Link href="/">
          <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
          Back to home
        </Link>
      </Button>
    </div>
  );
}
