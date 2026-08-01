import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="hidden w-[280px] shrink-0 lg:block">
        <Skeleton className="h-[720px] rounded-[32px]" />
      </div>
      <div className="flex flex-1 flex-col gap-5 lg:pl-6">
        <Skeleton className="h-20 rounded-[28px]" />
        <Skeleton className="h-14 rounded-[24px]" />
        <Skeleton className="h-[220px] rounded-[32px]" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[220px] rounded-[28px]" />
          <Skeleton className="h-[220px] rounded-[28px]" />
        </div>
        <Skeleton className="h-[320px] rounded-[32px]" />
      </div>
    </main>
  );
}
