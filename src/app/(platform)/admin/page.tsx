import { getFounders, getStartups, getInternships, getEvents } from "@/lib/firebase/fetchers";
import { AdminClient } from "./admin-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [founders, startups, internships, events] = await Promise.all([
    getFounders(),
    getStartups(),
    getInternships(),
    getEvents(),
  ]);

  return (
    <AdminClient
      foundersCount={founders.length}
      startupsCount={startups.length}
      internshipsCount={internships.length}
      eventsCount={events.length}
    />
  );
}
