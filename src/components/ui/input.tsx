import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        "flex h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus-visible:ring-4 focus-visible:ring-ring placeholder:text-muted-foreground/80",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
