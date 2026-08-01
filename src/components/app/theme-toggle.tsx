"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const checked = resolvedTheme === "dark";

  return (
    <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 text-sm">
      <SunMedium className="h-4 w-4 text-muted-foreground" />
      <Switch
        checked={checked}
        onCheckedChange={(next) => setTheme(next ? "dark" : "light")}
        aria-label="Toggle color theme"
      />
      <MoonStar className="h-4 w-4 text-muted-foreground" />
    </label>
  );
}
