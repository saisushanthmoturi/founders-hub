import { getFounders, getStartups, getInternships, getEvents, getNews } from "@/lib/firebase/fetchers";
import { DashboardClient } from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [founders, startups, internships, events, news] = await Promise.all([
    getFounders(),
    getStartups(),
    getInternships(),
    getEvents(),
    getNews(),
  ]);

  return (
    <DashboardClient
      founders={founders}
      startups={startups}
      internships={internships}
      events={events}
      news={news}
    />
  );
}
