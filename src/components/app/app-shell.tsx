import { BottomNavigation } from "@/components/app/bottom-navigation";
import { DesktopRail } from "@/components/app/desktop-rail";
import { FloatingSearch } from "@/components/app/floating-search";
import { HeaderBar } from "@/components/app/header-bar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute right-[-8rem] top-[-8rem] h-72 w-72 rounded-full bg-soft/70 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-[-8rem] h-80 w-80 rounded-full bg-muted/60 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-screen w-full max-w-[1480px] px-0 lg:px-4">
        <DesktopRail />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col px-4 pb-28 pt-4 sm:px-6 lg:pb-8 lg:pl-6 lg:pt-6">
          <HeaderBar />
          <FloatingSearch />
          <main className="mt-5 flex-1">{children}</main>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
