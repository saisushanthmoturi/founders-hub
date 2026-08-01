import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="surface glass-line soft-shadow flex w-full max-w-lg flex-col gap-6 rounded-[32px] p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-soft text-soft-foreground">
          <Compass className="h-8 w-8" />
        </div>
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Route not found
          </p>
          <h1 className="balance text-3xl font-semibold tracking-tight">
            This space is still being built inside the network.
          </h1>
          <p className="text-sm leading-7 text-muted-foreground">
            Head back to the core experience to browse founders, startups, and
            opportunities.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-2xl">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return home
          </Link>
        </Button>
      </div>
    </main>
  );
}
